// Webpack follows this import and includes the CSS in the built page.
// We're loading it for its styling, so there's no variable to assign it to.
import "./styles.css";


// These named imports match functions exported by the other files.
// "./" means the files are in the same folder as index.js.
import { createBoard } from "./model.js";
import { loadProjects, saveProjects } from "./storage.js";
import { mountView } from "./view.js";

// Load once when the page starts. If saved.projects is undefined,
// createBoard() makes Inbox using its default parameter.
const saved = loadProjects();
const board = createBoard(saved.projects);

// The selected project is temporary UI state. The saved tasks stay available
// after a refresh, and each new page load starts by displaying Inbox.
let activeId = "inbox";

function persist() {
    // Save after changing data. If loading failed, use the warning message
    // instead of risking an overwrite of the old storage.
    return saved.writable ? saveProjects(board.snapshot()) : saved.message;
}

const view = mountView({
    // The view calls this whenever it needs the latest data to draw.
    state: () => ({ activeId, projects: board.snapshot() }),

    actions: {
        select(projectId) {
            // Changing which project we see doesn't edit any tasks.
            activeId = projectId;
        },

        addProject(name) {
            // addProject returns the new ID. Use it to show the new empty project.
            activeId = board.addProject(name);
            return persist();
        },

        saveTask(destination, fields, edit) {
            board.saveTask(destination, fields, edit);

            // If the task moved, show where it landed so the change is visible.
            activeId = destination;
            return persist();
        },

        complete(projectId, taskId, complete) {
            board.setComplete(projectId, taskId, complete);
            return persist();
        },

        remove(projectId, taskId) {
            board.removeTask(projectId, taskId);
            return persist();
        },
    },
});

if (saved.message) view.announce(saved.message);