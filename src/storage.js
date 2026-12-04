// Reuse the same date and priority rules the app uses when creating tasks.
import { isCalendarDate, priorities } from "./model.js";

// This is the name you'll see in Chrome's Local Storage panel.
const key = "todays-list:v1";

function isTask(task) {
    // Check each field the app needs before it tries to display a saved task.
    return task !== null
        && typeof task === "object"
        && typeof task.id === "string"
        && typeof task.title === "string"
        && typeof task.description === "string"
        && typeof task.complete === "boolean"
        && priorities.includes(task.priority)
        && isCalendarDate(task.dueDate);
}

function isProjectList(projects) {
    // The app opens on Inbox, so the saved list needs that project.
    // Then check that every project has a name, an ID, and a valid task list.
    return Array.isArray(projects)
        && projects.some((project) => project?.id === "inbox")
        && projects.every((project) =>
            typeof project?.id === "string"
            && typeof project.name === "string"
            && Array.isArray(project.tasks)
            && project.tasks.every(isTask)
        );
}

export function loadProjects() {
    try {
        const raw = localStorage.getItem(key);

        // A missing key is normal on the first visit. Passing undefined
        // to createBoard() lets it make the default Inbox.
        if (raw === null) return { projects: undefined, writable: true, message: "" };

        // The browser stores text. JSON.parse turns it back into an array.
        // Check that the array has the structure our app expects.
        const projects = JSON.parse(raw);
        if (!isProjectList(projects)) throw new Error("Unexpected saved data.");

        return { projects, writable: true, message: "" };
    } catch {
        // Let the app run for this visit while leaving the old saved data alone.
        return {
            projects: undefined,
            writable: false,
            message: "Saved data could not be read. New changes will last until reload.",
        };
    }
}

export function saveProjects(projects) {
    try {
        // JSON.stringify turns the current project array into text.
        // Saving after each change makes edits and deletions survive a refresh.
        localStorage.setItem(key, JSON.stringify(projects));
        return "";
    } catch {
        // If the browser blocks storage, give the page a warning to display.
        return "Could not save to this browser. New changes will last until reload.";
    }
}