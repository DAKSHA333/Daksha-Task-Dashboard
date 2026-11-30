# Taskfolio — Task & Assignment Management Dashboard

Daksha's AngularJS 3-day individual practical assignment. A separate project from the Krishikan farmer assignments.

## Run

Open index.html using VS Code Live Server, or run this from the project directory:

```sh
python -m http.server 5180 --bind 127.0.0.1
```

Open http://127.0.0.1:5180/ . There is no build step, account or backend. AngularJS 1.8.3 and Inter are included locally. API requests need internet access.

## Assignment coverage

- Day 1: AngularJS module/controller, $scope, ng-repeat, ng-model, ng-if, ng-show, ng-hide, summary dashboard and completion progress.
- Day 2: required title, description, priority, due date and status; create/edit/delete; whitespace validation; search; Pending/In Progress/Completed and priority filters; sorting; completion toggle; delete confirmation.
- Day 3: TaskApi service wraps $http GET and POST. Loading states, 15-second timeouts, errors, retry, JSON response/status previews and duplicate-request guards.

## Files

- index.html: semantic AngularJS views and native modal dialogs.
- assets/style.css: responsive dashboard styles.
- assets/vendor/angular.min.js: AngularJS runtime, original MIT header retained.
- assets/fonts/: Inter font and SIL Open Font License.
- js/services.js: TaskStore localStorage adapter and TaskApi REST service.
- js/app.js: dashboard state, validation, CRUD, filters and API interaction.

## Data behavior

Six fictional sample tasks appear on first use. CRUD changes are saved in this browser using localStorage. Empty lists remain empty after reload. Browser storage is not a shared database; clearing browser data removes tasks. If storage is blocked, the app displays an error and works in memory. Due dates are date-only local calendar values; past dates are permitted and display Overdue unless complete.

GET https://jsonplaceholder.typicode.com/todos?userId=1 fetches sample tasks. Import explicitly adds one to the local dashboard; repeat imports are prevented. Because this API has no deadline, imports show Not set until edited. Editing requires a deadline.

POST https://jsonplaceholder.typicode.com/todos sends title, completed and userId. It simulates creation and does not persist remotely. Description, priority and due date remain local. Sending does not add another local record. Only send fictional task content.

## Technical review

ng-model synchronizes the form and controller. AngularJS form metadata disables invalid submission; handlers recheck validity. angular.copy isolates edits until Save, so Cancel preserves the original. ng-repeat uses stable local IDs, independent of simulated API IDs. TaskApi owns network operations; the controller handles promise success/failure/finally states. TaskStore owns persistence.

AngularJS is a legacy framework used here for education. This is not a production team task system. No authentication or multi-user synchronization is included. Native dialogs require a modern browser. Tables scroll horizontally on narrow screens.

## Links and submission

- [Open the live application](https://daksha333.github.io/Daksha-Task-Dashboard/)
- [GitHub repository](https://github.com/DAKSHA333/Daksha-Task-Dashboard)
- [Submission report and screenshot gallery](https://daksha333.github.io/Daksha-Task-Dashboard/submission/Submission-Report.html)
- [Download the submission ZIP](https://github.com/DAKSHA333/Daksha-Task-Dashboard/raw/refs/heads/main/Daksha-Taskfolio-Submission.zip)
- [Demo recording script](https://github.com/DAKSHA333/Daksha-Task-Dashboard/blob/main/submission/03-Documentation/Demo-Video-Script.txt)

The screen recording will be added by Daksha.

## PDF report for Google Drive

[Download the submission PDF](https://github.com/DAKSHA333/Daksha-Task-Dashboard/raw/refs/heads/main/submission/Submission-Report.pdf). All ten screenshots are embedded.
