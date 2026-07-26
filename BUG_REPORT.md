# Bug report

## Fixed: page 1 skipped the first page of tasks

- **Expected:** `GET /tasks?page=1&limit=10` returns tasks 1–10.
- **Actual:** it returned tasks 11–20 because the service calculated the offset as `page * limit`.
- **Location/cause:** `task-api/src/services/taskService.js`, `getPaginated`. The calculation used a one-based page number as though it were zero-based.
- **How discovered:** the service and integration pagination tests expected the first two created tasks for `page=1&limit=2`; the original implementation returned the third task instead.
- **Fix:** calculate the offset with `(page - 1) * limit`.

## Fixed: completing a task overwrote its priority

- **Expected:** marking a high-priority task complete should change its status and add `completedAt`, while preserving its original priority.
- **Actual:** `completeTask` forcibly sets `priority: 'medium'`.
- **Location/cause:** `task-api/src/services/taskService.js`, `completeTask`. The new object explicitly hard-codes a priority value.
- **How discovered:** direct service testing of a task created with `priority: 'high'`.
- **Fix:** removed the `priority: 'medium'` assignment. Completing a task now preserves all existing fields and changes only `status` and `completedAt`.

## Fixed: README status values did not match the implementation

- **Expected:** the public API reference and validators use the same status vocabulary.
- **Actual:** `README.md` documents `pending | in-progress | completed`, while the application accepts `todo | in_progress | done`.
- **Location/cause:** `README.md` versus `task-api/src/utils/validators.js` and `ASSIGNMENT.md`.
- **Fix:** updated the README to document the implemented `todo | in_progress | done` values, the completed assignment endpoint, and the `assignee` field.
