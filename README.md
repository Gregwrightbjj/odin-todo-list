# Today's List

Today's List is a browser task manager built for
[The Odin Project](https://www.theodinproject.com/lessons/node-path-javascript-todo-list).

Create projects and tasks, set due dates and priorities, and expand a task
to edit, complete, move, or delete it. The app saves changes in this browser
and restores them when you reload.

## Run locally

1. Run `npm ci` to install the tool versions recorded in `package-lock.json`.
2. Run `npm run dev` and open the localhost address printed in the terminal.
3. Run `npm run build` to write the production site into `dist/`.

## How it works

- `src/model.js` owns the rules and project data.
- `src/view.js` builds the visible lists and reads form input.
- `src/storage.js` saves and loads the data as JSON.
- `src/index.js` connects those pieces and saves changes after each action.

## Try it

Create a project and a task. Edit the task and refresh to check that the
change survives. Delete the task and refresh again to confirm it stays gone.