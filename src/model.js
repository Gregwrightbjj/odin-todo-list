// Export lets another module use the same list when checking saved data.
export const priorities = ["low", "normal", "high"];

export function isCalendarDate(value) {
    // A date field should give us a string like "2026-12-10".
    // The pattern checks the shape: four digits, two digits, and two digits.
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

    // JavaScript can roll an impossible date into the next month.
    // Convert it back to its ISO date and compare the first ten characters.
    // If the day changed during conversion, the original date was invalid.
    const date = new Date(value);
    return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

// A factory is a function that returns a new object. For a new task,
// `previous` is empty. For an edit, it is the old task we want to preserve.
export function createTask(fields, previous = {}) {
    const title = fields.title.trim();

    // required on an input checks that it has a value. trim() also catches
    // an entry containing only spaces. The model protects its stored data.
    if (!title || !isCalendarDate(fields.dueDate) || !priorities.includes(fields.priority)) {
        throw new Error("Enter a title, a valid due date, and a priority.");
    }

    return {
        // ?? takes the right side only when the old value is null or undefined.
        // This keeps the old ID on an edit and issues a fresh one on creation.
        id: previous.id ?? crypto.randomUUID(),
        title,
        description: fields.description.trim(),
        dueDate: fields.dueDate,
        priority: fields.priority,

        // Keep the old checked state on edit. A new task starts unchecked.
        complete: previous.complete ?? false,
    };
}

// If nothing was loaded from storage, the default value gives us Inbox.
// When we pass a saved array, it becomes the board's starting data instead.
export function createBoard(projects = [{ id: "inbox", name: "Inbox", tasks: [] }]) {
    const findProject = (id) => projects.find((project) => project.id === id);

    function addProject(rawName) {
        const name = rawName.trim();
        if (!name) throw new Error("Enter a project name.");

        // A project gets a stable ID and a fresh, empty list of tasks.
        const project = { id: crypto.randomUUID(), name, tasks: [] };
        projects.push(project);
        return project.id;
    }

    function saveTask(destinationId, fields, edit) {
        const destination = findProject(destinationId);
        if (!destination) throw new Error("Select an available project.");

        // With no edit record, there is no old task to replace.
        if (!edit) {
            destination.tasks.push(createTask(fields));
            return;
        }

        // The editor remembers the old project and task IDs separately
        // from the destination the user chose in the form.
        const source = findProject(edit.projectId);
        const index = source?.tasks.findIndex((task) => task.id === edit.taskId) ?? -1;
        if (index === -1) throw new Error("This task is no longer available.");

        // Validate the new fields before changing the old list. If validation
        // throws an error, the original task is still where it was.
        const updated = createTask(fields, source.tasks[index]);

        if (source === destination) {
            source.tasks[index] = updated;
        } else {
            // splice removes one item at index. push adds the replacement
            // to the end of the destination's list.
            source.tasks.splice(index, 1);
            destination.tasks.push(updated);
        }
    }

    function setComplete(projectId, taskId, complete) {
        const task = findProject(projectId)?.tasks.find((item) => item.id === taskId);
        if (task) task.complete = complete;
    }

    function removeTask(projectId, taskId) {
        const project = findProject(projectId);

        // filter makes a list containing every task except the one we clicked.
        if (project) project.tasks = project.tasks.filter((task) => task.id !== taskId);
    }

    return {
        addProject,
        saveTask,
        setComplete,
        removeTask,

        // Give the screen a copy of the projects and the nested tasks.
        // The view can read them without accidentally changing the model.
        snapshot: () => structuredClone(projects),
    };
}