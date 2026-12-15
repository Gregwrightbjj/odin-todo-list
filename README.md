# Project 11 · Today's List

Today's List is a browser task manager built for The Odin Project. It opens on **Inbox** and lets you create separate projects, such as **Home** or **Work**. A task has a title, description, due date, and priority. Expand its row to see the details, mark it complete, edit it, move it to another project, or delete it. The app saves project and task changes in the same browser and restores them on reload. [Odin’s Todo List assignment](https://www.theodinproject.com/lessons/node-path-javascript-todo-list#assignment)

**Live demo** [Open Today’s List on GitHub Pages](https://gregwrightbjj.github.io/odin-todo-list/)

## Visual walkthrough

![Today’s List with projects on the left and the Inbox and new-task form on the right](docs/screenshots/todo-list-browser.png)

**How to read it.** Choose a project on the left. Its task list and the form for a new task appear on the right.

Add, finish, and move **Water plants** to Inbox, then refresh to check that it stayed saved. [Open the project walkthrough](https://github.com/Gregwrightbjj/Full_Stack/blob/main/PROJECT_CHEAT_SHEETS/odin-todo-list.md)

## Quick navigation

- [Try the live site](#try-the-live-site)
- [Set up a fresh clone](#set-up-a-fresh-clone)
- [Run the development preview](#run-the-development-preview)
- [Build and run the production preview](#build-and-run-the-production-preview)
- [Follow Water plants from Home to Inbox](#follow-water-plants-from-home-to-inbox)
- [Follow a task through the app](#follow-a-task-through-the-app)
- [Check the browser behavior](#check-the-browser-behavior)
- [Troubleshooting](#troubleshooting)
- [Publish to GitHub Pages](#publish-to-github-pages)

## Try the live site

You can try the published app directly in your browser. A first visit opens **Inbox** and shows **No tasks yet.** Use the steps below to see a task through its full lifecycle.

1. Enter **Home** in **New project** and choose **Add project**. A Home button appears, the task heading changes to **Home**, and the status says **Project added.**
2. Add **Water plants** with the description **Use a small cup**, a due date, and **High** priority. Choose **Home** as the project and select **Add task**. The row shows the title, date, and written priority.
3. Expand the row to read the description. Check **Completed**, then select **Edit**. Change the description and choose **Inbox** in the Project dropdown. **Save changes** moves the task and opens Inbox. The checked state stays with the task.
4. Refresh the page. Expand **Water plants** and check the edited description and completion checkbox. If you moved a task to a different project, select that project after refresh. The page always starts on Inbox.
5. Delete the task and refresh again. The task stays gone, and the project you created stays in the sidebar.

To see what the browser actually saved, open **Chrome DevTools → Application → Local Storage**, select the live site’s origin, and look for `todays-list:v1`. The value is a JSON snapshot of the projects and their tasks. Changes are stored in the browser profile you use for that address. Opening the app in a different profile or on a different device gives you separate task data.

## Set up a fresh clone

Use the Ubuntu WSL terminal. The current lockfile pins Webpack, its CLI, and its dev server. The dev server requires Node **22.15.0 or newer**. Python 3 is only needed for the optional local preview of the production files.

```bash
# Clone from GitHub over SSH. Expect an odin-todo-list folder.
git clone git@github.com:Gregwrightbjj/odin-todo-list.git

# Enter the new project so npm finds its package.json.
cd odin-todo-list

# Check that the path ends in odin-todo-list.
pwd

# Show the installed Node version. Expect a version beginning with v.
node --version

# Show the installed npm version. Expect a version number.
npm --version

# Install the exact dependencies recorded in package-lock.json.
# Run this on a fresh clone or when you need to restore the locked install.
npm ci

# Verify that package.json contains the named shortcuts.
npm pkg get scripts.dev scripts.build
```

**What these commands do.** Git downloads the repository and its history into `odin-todo-list`. The folder changes put the following project commands inside the clone. npm installs the versions recorded in the lockfile into node_modules. npm prints the project’s saved script definitions so you can check the setup. The version command prints what this terminal is actually running.

For an existing copy in this WSL workspace, open it with `cd /mnt/c/Users/lilti/Full_Stack/repos/odin-todo-list` and skip the clone command. You can keep using the packages already installed there. Before moving on, check that the last command lists both entries:

| Script in `package.json` | What npm runs |
| --- | --- |
| `dev` | `webpack serve --mode development` |
| `build` | `webpack --mode production` |

**Why both files matter.** `package.json` names the packages and defines shortcuts such as `dev` and `build`. `package-lock.json` records the exact versions, including dependencies of dependencies. `npm ci` downloads those versions into `node_modules/`. The shortcut names come from this project’s manifest. Keep both manifest files in Git. The ignore rules keep the downloaded `node_modules/` and generated `dist/` outside normal source commits. [npm clean install](https://docs.npmjs.com/cli/v11/commands/npm-ci/) · [npm scripts](https://docs.npmjs.com/cli/v11/commands/npm-run/)

## Run the development preview

```bash
# Start the development server from the folder containing package.json.
# Keep this terminal running while you edit files under src/.
npm run dev
```

**What these commands do.** Webpack starts the local development preview.

Open the address Webpack prints, usually [http://localhost:8080/](http://localhost:8080/). You should see **Today’s List**, **Inbox**, and both forms. Saving source changes triggers a rebuild and updates the preview. The dev server can serve its output from memory. Use the disk build below when you want to check the files you would actually publish.

Use a second WSL terminal in the project folder for Git or the production build. Press **Ctrl+C** in the running server’s terminal to stop it.

### If saved changes only appear after restarting Webpack

If refreshing still shows the old page, check whether Webpack compiles again after a save. WSL can miss file-change notifications for projects on the Windows drive under `/mnt/c`. Polling checks for saved changes every second. To test it for one session, stop the current dev server with **Ctrl+C**, then run this from the project root.

```bash
# Check for file changes every second during this preview session.
WATCHPACK_POLLING=1000 CHOKIDAR_USEPOLLING=true CHOKIDAR_INTERVAL=1000 npm run dev
```

**What these commands do.** Webpack starts the local development preview and polls for file changes with these settings.

Save a small change in `src/`. The terminal should compile while the same server keeps running. If the red overlay points to `chrome-extension://`, test the same URL in Incognito with the extension off. [Permanent setup and browser troubleshooting](https://github.com/Gregwrightbjj/Full_Stack/blob/main/JAVASCRIPT_CHEAT_SHEET.md#fix-stale-webpack-previews-and-live-reload-in-wsl)

## Build and run the production preview

```bash
# Write the publishable HTML, JavaScript, and CSS into dist/.
# && only checks for index.html if the build command succeeds.
npm run build && ls -l dist/index.html

# Serve the generated folder on port 8000. Binding to 127.0.0.1
# makes this local preview available from the same computer.
python3 -m http.server --bind 127.0.0.1 --directory dist 8000
```

**What these commands do.** Python serves the built files in dist on localhost port 8000 while the terminal process runs. Webpack builds the browser-ready files in dist and the file listing checks that dist/index.html exists.

Open [http://127.0.0.1:8000/](http://127.0.0.1:8000/) after the build succeeds. If `dist/index.html` already exists and you only want to preview that build, run just the Python command. To see edits here, run `npm run build` again and reload. Press **Ctrl+C** to stop Python’s server.

The development URL and production preview have different origins. An origin includes the **scheme, host, and port**, so `http://localhost:8080/` and `http://127.0.0.1:8000/` each get their own task storage. The live GitHub Pages URL will also have its own stored data. A fresh Inbox on a different origin is expected.

## Follow Water plants from Home to Inbox

- **Step 1** - Add Water plants to Home and mark it complete.
- **Step 2** - Move the task to Inbox and check that it stays complete.
- **Step 3** - Refresh and check that the completed task is still in Inbox.

#### 1. Home · before the move

![Water plants is checked in Home](docs/screenshots/todo-water-plants-home.png)

Create **Home**, add **Water plants** with the description **Use a small cup**, choose a due date and **High** priority, and open the task. Check **Completed**. Look for **Home** above the task and the checkmark below it.

#### 2. Inbox · after saving the move

![Water plants has moved to Inbox and is still checked](docs/screenshots/todo-water-plants-inbox.png)

Click **Edit**, change the **Project** dropdown to **Inbox**, then click **Save changes**. The app opens Inbox and shows the same checked task. Click **Home** to confirm the old list is empty.

#### 3. Inbox · after refreshing

![After a browser refresh, Water plants is still in Inbox with Completed checked](docs/screenshots/todo-water-plants-after-refresh.png)

Refresh the same page. The app starts in Inbox. Expand the task again and check the title, **Use a small cup**, and the **Completed** box.

**How to read it.** Compare the project heading and checkbox in all three pictures. The heading changes from Home to Inbox when you save. The checkmark stays on. After refresh, the temporary **Task saved.** message goes away, but the row comes back from the data saved in this browser.

**What you just did.** You moved **Water plants** without losing its checked status. When it still appears checked in **Inbox** after a refresh, you’ve confirmed the app saved both the move and the checkbox in browser storage.

## Follow a task through the app

Say you create **Home**, add **Water plants** with high priority, complete it, then edit its project to **Inbox**. The form gives the app the task fields and the destination project ID. The model finds the original task by its ID, preserves its completion state, and moves it to Inbox. The entry module saves the changed project list, and the view opens Inbox so you can see where the task landed.

```text
Form submission
   → view.js reads the named controls
   → index.js calls an action
   → model.js changes the matching record
   → storage.js saves a JSON snapshot
   → view.js shows the updated project and task list
```

| File | What it does |
| --- | --- |
| `src/index.html` | Provides the headings, forms, empty lists, and module script tag. |
| `src/styles.css` | Lays out the sidebar and task panel, stacks them on narrow screens, and styles priority, completion, and keyboard focus. |
| `src/index.js` | Starts the app, loads saved projects, tracks the active project, connects form actions to the model, and requests a save after data changes. |
| `src/model.js` | Creates projects and tasks, validates names and dates, and updates records by ID. A snapshot gives the view a copy of the data to display. |
| `src/storage.js` | Loads and validates saved JSON. It uses the browser key `todays-list:v1` and reports when storage is unreadable or unavailable. |
| `src/view.js` | Builds the project buttons and task rows, reads forms, and updates the page. Native `details` and `summary` let a task expand from a mouse or keyboard. |
| `webpack.config.js` | Starts at `src/index.html`. Webpack follows the module script and its imports, including the stylesheet, and produces browser files in `dist/`. |

The model uses `crypto.randomUUID()` for project and task IDs. Two tasks can have the same title and still be edited independently. On reload, the app restores projects and tasks and displays Inbox. Your selected project is temporary. If the browser blocks storage, the app can still accept changes for that visit, with a warning that they may disappear on reload.

**Why saving the rows is different from saving the rules.** A task’s title and checked state can be written as JSON, which is text the browser can store. The action that toggles a task is JavaScript code. On reload, the app reads the data back and the JavaScript modules supply the actions again. Try checking Water plants and refreshing. Seeing a checked box tells you the saved value came back, and toggling it again shows the app reconnected the action.

## Check the browser behavior

| Try this | Expected result |
| --- | --- |
| Open the app on a new origin. | Inbox exists and shows an empty task list. |
| Add **Home**, then add **Water plants** with a description, due date, and high priority. | Home opens. The row shows the title, due date, and priority. Expanding reveals the description and controls. |
| Create a second task with the same title and edit one of them. | Only the task you opened changes. |
| Mark the task complete, then edit it and move it to Inbox. | The task appears in Inbox and stays checked. |
| Open **DevTools → Application → Local Storage** for the current address. | The key `todays-list:v1` contains JSON for the current projects and tasks. |
| Refresh, delete the task, and refresh again. | The first refresh preserves the edit. The second preserves the deletion. |
| Tab to a task summary and press Enter. Narrow the window. | The task expands from the keyboard, focus is visible, and the panels stack at a narrow width. |

**Follow one example.** With **Water plants** checked in **Home**, edit it and choose **Inbox**. The task keeps its checked state while its project changes. A refresh clears the JavaScript state from the old page. The new page reads its saved data from browser storage. Seeing the task still checked in Inbox confirms both values were saved.

## Troubleshooting

| What you see | What it means | What to check first |
| --- | --- | --- |
| `Missing script: "dev"` or `"build"` | npm couldn't find the shortcut in the current project's `package.json`. Webpack didn't start. | Confirm the folder with `pwd` and the saved shortcuts with `npm pkg get scripts`. Restore a missing shortcut using the repair steps below. |
| Webpack or its command can't be found | npm found the shortcut, but one of its tools may be missing from this clone. | Use the install step under **Set up a fresh clone** to restore the dependencies. |
| `dist/index.html` is missing | There is no production entry page on disk. | Run the build step and read its first error. If npm just reported a missing build shortcut, fix that first. |
| **Webpack is running** stays on screen and Add project does nothing | The starter test page loaded, but the finished task app hasn't started. | Open `src/index.js` and confirm it imports and calls `mountView`. It also needs to import `loadProjects` and `saveProjects` from `src/storage.js`. |
| The published page opens blank, or the preview opens and a click fails | The browser may have loaded the HTML while a script failed to load or run. | Open **F12 → Network**, refresh, and check for a `404` on the app script. If the script loaded, open **Console** and look for the first app error. |
| Tasks are missing on another port | The browser stores tasks separately for each address and port. | Return to the exact address and port where you made the tasks. |

**How to read it.** If `Missing script: "build"` appears before the file check, fix the shortcut first. Checking `dist/index.html` again only makes sense after Webpack has had a chance to create it. [Webpack starter troubleshooting](https://github.com/Gregwrightbjj/odin-webpack-starter#troubleshooting)

Run a repair command only for the script that is missing:

```bash
# Write the preview command under scripts.dev in package.json.
npm pkg set 'scripts.dev=webpack serve --mode development'

# Write the production command under scripts.build in package.json.
npm pkg set 'scripts.build=webpack --mode production'

# Check the two values before restarting the preview or running a build.
npm pkg get scripts.dev scripts.build
```

**What these commands do.** npm writes the project settings or named scripts to package.json. npm prints the project’s saved script definitions so you can check the setup.

## Publish to GitHub Pages

Publishing is optional for the assignment. First verify the production preview and commit your intended source changes on `main`. This branch holds the source files, manifests, and README.

```bash
# Expect main with your completed source committed before switching branches.
git status -sb

# Push the source to GitHub. Expect main to update or be up to date.
git push -u origin main

# First deployment only: create a local branch to hold the build.
git branch gh-pages

# Switch to the local deployment branch. Expect Git to report gh-pages.
git switch gh-pages

# Bring in the source changes from main. Resolve any conflict before building.
git merge main --no-edit

# Build the publishable files. Expect a successful compile and dist/index.html.
npm run build && ls -l dist/index.html
```

**What these commands do.** Webpack builds the browser-ready files in dist and the file listing checks that dist/index.html exists. Git creates a branch name at the current commit. Git checks out the named branch. The following commands use that branch. Git brings the referenced branch’s work into the current branch using the merge settings in the command. Git sends the commits for the named branch to GitHub. Status shows the current branch and whether files or commits are still pending.

Stop if the build fails. After it succeeds, publish the contents of `dist/` at the root of the remote deployment branch.

```bash
# Force-add the ignored generated files on the local deployment branch.
git add -f -- dist/

# Review the staged paths. Expect only files under dist/.
git diff --cached --name-only

# Save the build. Expect a new local gh-pages commit when files changed.
git commit -m "Build Todo List for GitHub Pages"

# Push the contents of dist/ as the branch root, where Pages finds index.html.
git subtree push --prefix dist origin gh-pages

# Return to your source branch for future edits.
git switch main
```

**What these commands do.** Git stages `dist/` for the next snapshot and shows what is staged for review. Git checks out the named branch. The following commands use that branch. Git saves the staged snapshot as a local commit. Git publishes the contents of dist at the root of the gh-pages branch.

In **Settings → Pages**, this repository uses **Deploy from a branch**, **`gh-pages`**, and **`/ (root)`**. The published branch has `index.html`, `index.css`, and `index.mjs` at its root. Pages serves those built files, so a push to `main` updates the source and README on GitHub. When app code changes, rebuild and publish the deployment branch as well. A README-only edit can be pushed to `main` on its own.

After publishing a build, open the repository’s **Actions** tab and look for a successful **pages build and deployment** run. Then open the live site and repeat the refresh check above. [Deployment runs](https://github.com/Gregwrightbjj/odin-todo-list/actions) · [GitHub Pages publishing guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## What you just did

You connected a task edit to the model, the screen, and browser storage. Moving a completed **Water plants** task from Home to Inbox keeps its ID and checked state. Finding it in Inbox after a refresh shows that the browser saved the move and the app loaded it again.
