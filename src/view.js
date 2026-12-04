// The browser formats the date for the visitor's language.
// UTC keeps a saved calendar day from shifting to the previous day.
const dateFormat = new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeZone: "UTC",
});

function element(tag, text = "") {
    const node = document.createElement(tag);

    // textContent displays the user's text as written, including < and >.
    // It keeps task titles and descriptions from being interpreted as HTML.
    node.textContent = text;
    return node;
}

function button(text, handler) {
    const control = element("button", text);

    // This helper makes action buttons. Only the form's own submit button
    // should trigger a form submission.
    control.type = "button";
    control.addEventListener("click", handler);
    return control;
}

export function mountView({ state, actions }) {
    // Find the fixed parts of our HTML once. The contents of the lists
    // will change, but their container elements stay in place.
    const projectsList = document.querySelector("#projects");
    const tasksList = document.querySelector("#tasks");
    const heading = document.querySelector("#project-heading");
    const projectForm = document.querySelector("#project-form");
    const taskForm = document.querySelector("#task-form");
    const formHeading = document.querySelector("#form-heading");
    const saveButton = document.querySelector("#save-task");
    const cancelButton = document.querySelector("#cancel-edit");
    const status = document.querySelector("#status");

    // Find form controls by their name attributes, such as name="title".
    const field = (name) => taskForm.elements.namedItem(name);
    const announce = (message) => { status.textContent = message; };

    // null means the next submission creates a task.
    // An object here identifies the existing task the user is editing.
    let edit = null;

    function resetEditor(projectId) {
        edit = null;
        taskForm.reset();

        // reset() clears the inputs and restores their defaults.
        // Then choose the project the user is currently viewing.
        field("projectId").value = projectId;
        formHeading.textContent = "New task";
        saveButton.textContent = "Add task";
        cancelButton.hidden = true;
    }

    function beginEdit(projectId, task) {
        // Remember where the task came from, even if the user changes
        // the Project dropdown while editing.
        edit = { projectId, taskId: task.id };

        for (const name of ["title", "description", "dueDate", "priority"]) {
            field(name).value = task[name];
        }

        field("projectId").value = projectId;
        formHeading.textContent = "Edit task";
        saveButton.textContent = "Save changes";
        cancelButton.hidden = false;
        field("title").focus();
    }

    function taskRow(projectId, task) {
        const row = element("li");
        row.className = "task";

        // dataset writes HTML attributes such as data-priority="high".
        // CSS uses them to style the row based on its current task state.
        row.dataset.priority = task.priority;
        row.dataset.complete = String(task.complete);

        // Clicking a summary opens or closes its details. The browser
        // supplies that behavior, including Enter and Space support.
        const details = element("details");
        const summary = element("summary", task.title);
        const due = element("time", dateFormat.format(new Date(task.dueDate)));
        due.dateTime = task.dueDate;
        summary.append(" · ", due, " · ", element("strong", task.priority + " priority"));

        const label = element("label");
        const checkbox = element("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.complete;
        label.append(checkbox, " Completed");

        checkbox.addEventListener("change", () => {
            // checked is true or false. Send that value to the action,
            // which updates the matching task and saves the project list.
            const warning = actions.complete(projectId, task.id, checkbox.checked);

            // Update just this row so its details stay open and focus stays on the box.
            row.dataset.complete = String(checkbox.checked);
            announce(warning || (checkbox.checked ? "Task completed." : "Task reopened."));
        });

        const controls = element("div");
        controls.className = "actions";
        controls.append(
            label,
            button("Edit", () => beginEdit(projectId, task)),
            button("Delete", () => {
                const warning = actions.remove(projectId, task.id);

                // Redraw the list now that the task is gone. If the editor was
                // showing that same task, clear it so it can't submit an old edit.
                const { activeId } = render();
                if (edit?.taskId === task.id) resetEditor(activeId);
                announce(warning || "Task deleted.");
                heading.focus();
            })
        );

        details.append(summary, element("p", task.description || "No description."), controls);
        row.append(details);
        return row;
    }

    function render() {
        // Ask for a fresh snapshot before drawing anything.
        const { projects, activeId } = state();
        const current = projects.find((project) => project.id === activeId);
        const oldDestination = field("projectId").value || activeId;

        // Replace the visible project buttons with one button per project.
        // Each click handler remembers the ID of the project it was created for.
        projectsList.replaceChildren(...projects.map((project) => {
            const item = element("li");
            const choose = button(project.name, () => {
                actions.select(project.id);
                render();
                resetEditor(project.id);
                heading.focus();
            });

            if (project.id === activeId) choose.setAttribute("aria-current", "true");
            item.append(choose);
            return item;
        }));

        // Fill the form's Project dropdown from the same array.
        // The visible label is the name. The stored value is the unique ID.
        field("projectId").replaceChildren(...projects.map((project) => {
            const option = element("option", project.name);
            option.value = project.id;
            return option;
        }));
        field("projectId").value = oldDestination;

        // The selected project supplies both the heading and the visible rows.
        heading.textContent = current.name;
        const rows = current.tasks.map((task) => taskRow(current.id, task));
        tasksList.replaceChildren(...(rows.length ? rows : [element("li", "No tasks yet.")]));

        return { activeId };
    }

    projectForm.addEventListener("submit", (event) => {
        // Keep the page open. We're going to handle the submitted name here.
        event.preventDefault();

        try {
            const warning = actions.addProject(new FormData(projectForm).get("name"));
            projectForm.reset();
            resetEditor(render().activeId);
            announce(warning || "Project added.");
            field("title").focus();
        } catch (error) {
            // Show the problem while leaving the entered name available to fix.
            announce(error.message);
        }
    });

    taskForm.addEventListener("submit", (event) => {
        event.preventDefault();

        try {
            // FormData reads the named controls. Object.fromEntries turns them into
            // an object like { title: "...", dueDate: "...", projectId: "..." }.
            const fields = Object.fromEntries(new FormData(taskForm));

            // Pass the destination ID and edit record separately so the model can
            // tell where a moved task used to live and where it should land.
            const warning = actions.saveTask(fields.projectId, fields, edit);
            resetEditor(render().activeId);
            announce(warning || "Task saved.");
            field("title").focus();
        } catch (error) {
            announce(error.message);
        }
    });

    cancelButton.addEventListener("click", () => {
        // Discard only the unfinished form edits. No task data is changed.
        resetEditor(state().activeId);
        announce("Edit cancelled.");
        field("title").focus();
    });

    // On startup, draw Inbox and make it the form's default destination.
    resetEditor(render().activeId);
    return { announce };
}