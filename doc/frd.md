# Functional Requirements Document (FRD)
## Intelligent Task Management System

---

## Version History

| Version | Date       | Author          | Changes                        |
|---------|------------|-----------------|--------------------------------|
| 1.0     | 2026-03-25 | FRD Author Agent | Initial release based on requirement.md |

---

## 1. Introduction & Purpose

This Functional Requirements Document (FRD) defines the observable, testable behaviour of the **Intelligent Task Management System**. It translates the business requirements captured in `requirement.md` into use cases, user stories, acceptance criteria, and a traceable functional requirements catalogue that development and QA teams can work from directly.

**Scope**: Task creation, assignment, dependency management, status tracking, listing/filtering, and project progress reporting for software development teams.

**Intended Audience**: Developers, QA Engineers, Team Leads, Project Managers.

**Out of Scope**: Authentication/Identity Provider integration, billing, and third-party integrations not referenced in `requirement.md`.

---

## 2. System Overview

The Intelligent Task Management System (ITMS) is a lightweight, team-oriented application that enables software project teams to create and manage tasks, assign workload across team members, define and enforce task dependencies, track detailed status histories, filter task lists by multiple criteria, and view real-time project progress summaries. The system automatically marks tasks as **Blocked** when an upstream dependency is incomplete, and surfaces notifications to relevant stakeholders when assignments change, dependencies block progress, or statuses are updated. All data inputs are validated at point of entry, and every error returns a clear, actionable message to the user.

---

## 3. User Roles & Permissions Matrix

| Feature                            | Developer | Team Lead | Project Manager | QA Engineer |
|------------------------------------|:---------:|:---------:|:---------------:|:-----------:|
| Create Task                        | ✅        | ✅        | ✅              | ✅          |
| Edit Own Task                      | ✅        | ✅        | ✅              | ✅          |
| Edit Any Task                      | ❌        | ✅        | ✅              | ❌          |
| Delete Task                        | ❌        | ✅        | ✅              | ❌          |
| Assign Task to Self                | ✅        | ✅        | ✅              | ✅          |
| Assign Task to Others              | ❌        | ✅        | ✅              | ❌          |
| Reassign Task                      | ❌        | ✅        | ✅              | ❌          |
| Add/Remove Task Dependencies       | ✅        | ✅        | ✅              | ✅          |
| Update Task Status                 | ✅        | ✅        | ✅              | ✅          |
| View Status History                | ✅        | ✅        | ✅              | ✅          |
| List & Filter Tasks                | ✅        | ✅        | ✅              | ✅          |
| View Project Progress Summary      | ✅        | ✅        | ✅              | ✅          |
| Export Progress Report             | ❌        | ✅        | ✅              | ❌          |
| Manage User Accounts               | ❌        | ❌        | ✅              | ❌          |
| View All Users' Workload           | ❌        | ✅        | ✅              | ❌          |

---

## 4. Use Cases

### UC-001 — Task Creation

| Field         | Detail |
|---------------|--------|
| **Actor**     | Developer, Team Lead, Project Manager, QA Engineer |
| **Preconditions** | User is authenticated. At least one team member exists in the system. |
| **Postconditions** | A new task is persisted with a unique Task ID and status **To Do**. |
| **Business Rules** | BR-001, BR-002, BR-003 |

**Normal Flow**
1. User navigates to the task creation screen.
2. User enters Task Title (required).
3. User enters Description (optional).
4. User selects Priority: Low, Medium, or High.
5. User selects or enters Estimated Completion Date.
6. User selects an Assigned User from the team member list (optional at creation).
7. User submits the form.
8. System validates all fields (see §7 Data Requirements).
9. System generates a unique Task ID in format `T[NNN]` (auto-increment).
10. System persists the task with Status = **To Do**.
11. System displays a success confirmation with the generated Task ID.

**Alternative Flows**

- **A1 — Validation Failure**: At step 8, if any required field is missing or invalid, system highlights the offending field(s) and displays error messages (see §10 Error Handling). Flow returns to step 2.
- **A2 — Assigned User Not Available**: User may leave the Assigned User field blank; the task is created with status **Unassigned** until assignment occurs via UC-002.

---

### UC-002 — Task Assignment

| Field         | Detail |
|---------------|--------|
| **Actor**     | Team Lead, Project Manager |
| **Preconditions** | Task exists in the system with any status except **Completed**. Target user exists and is active. |
| **Postconditions** | Task's assigned user is updated. Previous assignee (if any) receives a notification. |
| **Business Rules** | BR-004, BR-005 |

**Normal Flow**
1. Actor opens an existing task detail view.
2. Actor selects **Assign / Reassign** action.
3. System displays list of available team members.
4. Actor selects the target team member.
5. Actor optionally adds a reassignment note.
6. Actor confirms the assignment.
7. System updates the `assigned_user` field on the task.
8. System records a change-log entry with timestamp, old assignee, new assignee, and actor.
9. System sends a notification to the new assignee (see §9 Notification Requirements).
10. If a previous assignee existed, system sends a reassignment notification to them.
11. System displays confirmation of the updated assignment.

**Alternative Flows**

- **A1 — Target User Has High Workload**: System displays a warning (informational only) that the selected user currently has ≥ 10 open tasks. Actor may proceed or choose a different user.
- **A2 — Task is Completed**: System blocks assignment and displays: *"Completed tasks cannot be reassigned."*

---

### UC-003 — Task Dependency Management

| Field         | Detail |
|---------------|--------|
| **Actor**     | Developer, Team Lead, Project Manager, QA Engineer |
| **Preconditions** | At least two tasks exist in the system. |
| **Postconditions** | Dependency relation is recorded. Dependent task status is re-evaluated. |
| **Business Rules** | BR-006, BR-007, BR-008 |

**Normal Flow**
1. Actor opens a task detail view (the **dependent** task).
2. Actor selects **Manage Dependencies** action.
3. System displays a searchable list of other tasks.
4. Actor selects one or more tasks that must be completed first (**upstream** tasks).
5. Actor confirms the dependency.
6. System validates there are no circular dependencies (A → B → A).
7. System persists dependency record(s).
8. System checks the status of each upstream task.
9. For each upstream task that is **not Completed**, system sets the dependent task status to **Blocked**.
10. System sends a notification to the dependent task's assignee (see §9).
11. System displays updated task view showing dependency list and current status.

**Alternative Flows**

- **A1 — Circular Dependency Detected**: At step 6, system rejects the dependency and displays: *"Circular dependency detected: [Task ID] → [Task ID]. Dependency not saved."*
- **A2 — All Upstream Tasks Already Completed**: At step 9, system does not change dependent task status to Blocked; status remains unchanged.
- **A3 — Remove Dependency**: Actor selects an existing dependency and removes it. System re-evaluates Blocked status across remaining dependencies. If none remain unfinished, system clears the Blocked status.

---

### UC-004 — Task Status Tracking

| Field         | Detail |
|---------------|--------|
| **Actor**     | Developer, Team Lead, Project Manager, QA Engineer |
| **Preconditions** | Task exists in the system. |
| **Postconditions** | Task status is updated. A history record is appended. |
| **Business Rules** | BR-009, BR-010, BR-011 |

**Normal Flow**
1. Actor opens task detail view.
2. Actor selects **Update Status** action.
3. System displays allowed next-state transitions based on current status (see BR-009).
4. Actor selects the new status.
5. Actor optionally adds a status change note.
6. Actor confirms the change.
7. System validates the transition is permitted.
8. System updates task status.
9. System appends a history record: `{ timestamp, previous_status, new_status, changed_by, note }`.
10. If status is set to **Completed**, system checks all tasks that depend on this task and removes the Blocked state from any whose remaining upstream tasks are all Completed (triggers UC-003 re-evaluation).
11. System sends status-change notification to the task's assignee and the Project Manager (see §9).

**Alternative Flows**

- **A1 — Blocked Task Manual Override**: A Team Lead or Project Manager may override a Blocked → In Progress transition. System logs the override in status history with actor name.
- **A2 — Invalid Transition**: If actor attempts a disallowed transition, system displays: *"Status change from [current] to [requested] is not permitted."*

---

### UC-005 — Task Listing and Filtering

| Field         | Detail |
|---------------|--------|
| **Actor**     | Developer, Team Lead, Project Manager, QA Engineer |
| **Preconditions** | User is authenticated. |
| **Postconditions** | A filtered list of tasks matching all applied criteria is displayed. |
| **Business Rules** | BR-012 |

**Normal Flow**
1. Actor navigates to the Task List view.
2. System displays all tasks accessible to the actor's role.
3. Actor applies one or more filters:
   - **Status**: To Do / In Progress / Blocked / Completed
   - **Priority**: Low / Medium / High
   - **Assigned User**: select from team member list
   - **Due Date Range**: start date and/or end date
4. Actor may combine multiple filters (AND logic).
5. System returns tasks matching all applied filters.
6. System displays results as a paginated list (default: 20 items per page) with columns: Task ID, Title, Priority, Status, Assigned User, Due Date.
7. Actor may sort by any column (ascending/descending).
8. Actor may clear all filters to return to the full list.

**Alternative Flows**

- **A1 — No Results**: System displays: *"No tasks match the selected filters. Try adjusting your search criteria."*
- **A2 — Export Results**: Team Lead and Project Manager may export the filtered list as CSV.

---

### UC-006 — Project Progress Summary

| Field         | Detail |
|---------------|--------|
| **Actor**     | Developer, Team Lead, Project Manager, QA Engineer |
| **Preconditions** | At least one task exists in the system. |
| **Postconditions** | Progress summary is displayed and optionally exported. |
| **Business Rules** | BR-013 |

**Normal Flow**
1. Actor navigates to the Project Progress Summary view.
2. System calculates and displays:
   - Total Tasks
   - Completed Tasks (count and percentage)
   - In Progress Tasks (count)
   - Blocked Tasks (count)
   - Pending / To Do Tasks (count)
   - Completion percentage (Completed / Total × 100, rounded to 1 decimal)
3. System displays per-user workload: assignee name, tasks assigned, tasks completed, tasks in progress, tasks blocked.
4. System displays a list of currently Blocked tasks with their blocking dependencies.
5. Actor may filter the summary by date range (tasks with due dates within range).
6. Team Lead / Project Manager may export the summary as PDF or CSV.

**Alternative Flows**

- **A1 — No Tasks Exist**: System displays: *"No tasks have been created yet. Create your first task to see progress."*
- **A2 — All Tasks Completed**: System displays a completion banner: *"All tasks are complete! Project completion: 100%."*

---

## 5. User Stories

### UC-001 — Task Creation

---

**US-001** — Create a new task
> As a **Developer**, I want to create a new task with a title, description, priority, and due date, so that work items are formally tracked in the system.

**Acceptance Criteria**

```gherkin
Given I am logged in as a Developer
When I submit the task creation form with a valid title, priority "High", and due date "2026-04-30"
Then a new task is created with status "To Do"
And the system assigns a unique Task ID in the format T[NNN]
And I see a success message containing the new Task ID

Given I am logged in as a Developer
When I submit the task creation form with the title field empty
Then the task is not created
And I see the error message "Task title is required"

Given I am logged in as a Developer
When I submit the task creation form with a due date in the past
Then the task is not created
And I see the error message "Estimated completion date cannot be in the past"
```

**Story Points**: 3 | **BRD Ref**: REQ-1

---

**US-002** — Assign a task during creation
> As a **Team Lead**, I want to optionally assign a task to a team member at creation time, so that ownership is established immediately.

**Acceptance Criteria**

```gherkin
Given I am logged in as a Team Lead
When I create a task and select "Developer A" as the assigned user
Then the task is created with "Developer A" as the assignee
And "Developer A" receives an assignment notification

Given I am logged in as a Developer
When I create a task without selecting an assigned user
Then the task is created with the Assigned User field blank
And the task status shows "Unassigned"
```

**Story Points**: 2 | **BRD Ref**: REQ-1, REQ-2

---

### UC-002 — Task Assignment

---

**US-003** — Reassign a task to another team member
> As a **Team Lead**, I want to reassign an existing task to a different team member, so that workload can be balanced when priorities change.

**Acceptance Criteria**

```gherkin
Given I am logged in as a Team Lead
And Task T101 is assigned to "Developer A"
When I reassign T101 to "Developer B"
Then T101's assigned user is updated to "Developer B"
And "Developer B" receives a notification: "Task T101 has been assigned to you"
And "Developer A" receives a notification: "Task T101 has been reassigned away from you"
And the reassignment is recorded in the task change log with timestamp and my username

Given I am logged in as a Developer
And Task T101 is assigned to another user
When I attempt to reassign T101
Then the system denies the action
And I see the error message "You do not have permission to reassign tasks"
```

**Story Points**: 3 | **BRD Ref**: REQ-2

---

**US-004** — Workload warning on assignment
> As a **Team Lead**, I want to see a warning when assigning a task to a team member who already has a high workload, so that I can make an informed assignment decision.

**Acceptance Criteria**

```gherkin
Given I am logged in as a Team Lead
And "Developer A" has 10 open tasks
When I attempt to assign a new task to "Developer A"
Then I see the warning "Developer A currently has 10 open tasks. Proceed?"
And I can choose to confirm or cancel the assignment
```

**Story Points**: 2 | **BRD Ref**: REQ-2

---

### UC-003 — Task Dependency Management

---

**US-005** — Add a dependency between tasks
> As a **Developer**, I want to mark that a task depends on other tasks being completed first, so that the system automatically reflects blocked states.

**Acceptance Criteria**

```gherkin
Given I am logged in as a Developer
And Task T103 "Deploy Application" exists with status "To Do"
And Task T101 "Complete Integration Testing" exists with status "In Progress"
When I add T101 as a dependency of T103
Then T103 status changes to "Blocked"
And T103's dependency list shows T101
And T103's assignee receives a notification: "Task T103 is now blocked by T101"

Given I am logged in as a Developer
And Task T101 is already completed
When I add T101 as a dependency of T103
Then T103 status is NOT changed to "Blocked"
And the dependency is recorded
```

**Story Points**: 5 | **BRD Ref**: REQ-3

---

**US-006** — Prevent circular dependencies
> As a **Developer**, I want the system to prevent circular task dependencies, so that the project workflow cannot enter an unresolvable state.

**Acceptance Criteria**

```gherkin
Given Task T101 depends on Task T102
When I attempt to add T101 as a dependency of T102
Then the dependency is rejected
And I see the error message "Circular dependency detected: T102 → T101. Dependency not saved."
```

**Story Points**: 3 | **BRD Ref**: REQ-3

---

**US-007** — Auto-unblock task when dependency is completed
> As a **Developer**, I want a blocked task to automatically unblock when all its dependencies are completed, so that I don't have to manually update statuses.

**Acceptance Criteria**

```gherkin
Given Task T103 is "Blocked" with dependencies on T101 and T102
And T101 is "Completed"
When T102 status is updated to "Completed"
Then T103 status is automatically changed from "Blocked" to "To Do"
And T103's assignee receives a notification: "Task T103 is now unblocked and ready to start"
```

**Story Points**: 3 | **BRD Ref**: REQ-3, REQ-4

---

### UC-004 — Task Status Tracking

---

**US-008** — Update task status
> As a **Developer**, I want to update the status of my assigned task, so that the team can see the current state of work.

**Acceptance Criteria**

```gherkin
Given I am logged in as a Developer
And I am assigned to Task T101 with status "To Do"
When I change the status to "In Progress"
Then T101's status is updated to "In Progress"
And a history record is created: { timestamp, previous_status: "To Do", new_status: "In Progress", changed_by: <my username> }

Given I am logged in as a Developer
And Task T101 has status "Blocked"
When I attempt to change the status to "In Progress" without override permission
Then the system denies the action
And I see the error message "Blocked tasks can only be unblocked by a Team Lead or Project Manager"
```

**Story Points**: 3 | **BRD Ref**: REQ-4

---

**US-009** — View task status history
> As a **QA Engineer**, I want to view the complete history of status changes for a task, so that I can audit the task's lifecycle during testing.

**Acceptance Criteria**

```gherkin
Given I am logged in as a QA Engineer
And Task T101 has had three status changes
When I open the Status History view for T101
Then I see a chronological list of all status changes
And each entry shows: timestamp, previous status, new status, changed by, optional note
```

**Story Points**: 2 | **BRD Ref**: REQ-4

---

### UC-005 — Task Listing and Filtering

---

**US-010** — Filter tasks by status and priority
> As a **Project Manager**, I want to filter the task list by status and priority, so that I can focus on high-priority in-progress items.

**Acceptance Criteria**

```gherkin
Given I am logged in as a Project Manager
And the system contains 20 tasks of varying statuses and priorities
When I apply filter Status = "In Progress" and Priority = "High"
Then only tasks that are both "In Progress" AND "High" priority are displayed
And the result count is shown above the list

Given no tasks match the applied filters
Then I see the message "No tasks match the selected filters. Try adjusting your search criteria."
```

**Story Points**: 3 | **BRD Ref**: REQ-5

---

**US-011** — Filter tasks by assigned user
> As a **Team Lead**, I want to filter tasks by assigned user, so that I can review each team member's workload.

**Acceptance Criteria**

```gherkin
Given I am logged in as a Team Lead
When I filter the task list by Assigned User = "Developer A"
Then only tasks assigned to "Developer A" are displayed
And the list shows Task ID, Title, Priority, Status, and Due Date columns
```

**Story Points**: 2 | **BRD Ref**: REQ-5

---

**US-012** — Filter tasks by due date range
> As a **Developer**, I want to filter tasks by due date range, so that I can prioritise tasks due this week.

**Acceptance Criteria**

```gherkin
Given I am logged in as a Developer
When I filter tasks with Due Date from "2026-04-01" to "2026-04-07"
Then only tasks with due dates within that range are displayed
And results are sorted by due date ascending by default
```

**Story Points**: 2 | **BRD Ref**: REQ-5

---

### UC-006 — Project Progress Summary

---

**US-013** — View project progress summary
> As a **Project Manager**, I want to see a summary of total, completed, in-progress, blocked, and pending tasks, so that I can report project status to stakeholders.

**Acceptance Criteria**

```gherkin
Given I am logged in as a Project Manager
And the system has 20 tasks: 8 Completed, 6 In Progress, 2 Blocked, 4 To Do
When I open the Project Progress Summary view
Then I see:
  | Metric             | Value  |
  | Total Tasks        | 20     |
  | Completed          | 8 (40%)|
  | In Progress        | 6      |
  | Blocked            | 2      |
  | Pending (To Do)    | 4      |

Given all 20 tasks are Completed
Then I see a banner message "All tasks are complete! Project completion: 100%."
```

**Story Points**: 3 | **BRD Ref**: REQ-6

---

**US-014** — View per-user workload in progress summary
> As a **Team Lead**, I want to see per-user task counts in the progress summary, so that I can identify overloaded or underutilised team members.

**Acceptance Criteria**

```gherkin
Given I am logged in as a Team Lead
When I open the Project Progress Summary view
Then I see a workload table with columns: Assignee, Assigned, Completed, In Progress, Blocked
And each row represents one team member
```

**Story Points**: 2 | **BRD Ref**: REQ-6

---

**US-015** — Export progress summary
> As a **Project Manager**, I want to export the project progress summary as PDF or CSV, so that I can share it in stakeholder reports.

**Acceptance Criteria**

```gherkin
Given I am logged in as a Project Manager
When I click "Export" and select "CSV"
Then a CSV file is downloaded containing all summary metrics and workload data

When I click "Export" and select "PDF"
Then a PDF file is downloaded with a formatted summary report
```

**Story Points**: 3 | **BRD Ref**: REQ-6

---

## 6. Functional Requirements Catalogue

| FR-ID  | Description | Priority | BRD Ref | Status |
|--------|-------------|----------|---------|--------|
| FR-001 | The system shall allow any authenticated user to create a task with title, description, priority, status, assigned user, and estimated completion date. | High | REQ-1 | Defined |
| FR-002 | The system shall auto-generate a unique Task ID in format `T[NNN]` upon task creation. | High | REQ-1 | Defined |
| FR-003 | The system shall set task status to **To Do** by default upon creation. | High | REQ-1 | Defined |
| FR-004 | The system shall allow a task to be assigned to a team member at creation time. | High | REQ-1, REQ-2 | Defined |
| FR-005 | The system shall allow Team Leads and Project Managers to assign or reassign any task to any active team member. | High | REQ-2 | Defined |
| FR-006 | The system shall record a change-log entry (timestamp, old assignee, new assignee, actor) for every assignment change. | Medium | REQ-2 | Defined |
| FR-007 | The system shall warn actors when assigning a task to a user who has ≥ 10 open tasks. | Low | REQ-2 | Defined |
| FR-008 | The system shall support defining dependencies between tasks (one-to-many). | High | REQ-3 | Defined |
| FR-009 | The system shall detect and reject circular dependency configurations. | High | REQ-3 | Defined |
| FR-010 | The system shall automatically set a task to **Blocked** when any of its upstream dependencies is not **Completed**. | High | REQ-3 | Defined |
| FR-011 | The system shall automatically re-evaluate and remove Blocked status from a task when all its upstream dependencies become Completed. | High | REQ-3, REQ-4 | Defined |
| FR-012 | The system shall allow any authenticated user to update task status through valid transitions. | High | REQ-4 | Defined |
| FR-013 | The system shall enforce status transition rules (see BR-009). | High | REQ-4 | Defined |
| FR-014 | The system shall maintain a status history log for each task recording every status change with timestamp, actor, and optional note. | High | REQ-4 | Defined |
| FR-015 | The system shall allow Team Leads and Project Managers to override Blocked → In Progress transitions. | Medium | REQ-4 | Defined |
| FR-016 | The system shall allow users to list all tasks accessible to their role. | High | REQ-5 | Defined |
| FR-017 | The system shall support filtering by status, priority, assigned user, and due date range, combinable with AND logic. | High | REQ-5 | Defined |
| FR-018 | The system shall display task list results in a paginated view (20 items per page by default). | Medium | REQ-5 | Defined |
| FR-019 | The system shall allow sorting of task list by any displayed column (ascending/descending). | Medium | REQ-5 | Defined |
| FR-020 | The system shall allow Team Leads and Project Managers to export filtered task lists as CSV. | Low | REQ-5 | Defined |
| FR-021 | The system shall display a project progress summary with total, completed, in-progress, blocked, and pending task counts. | High | REQ-6 | Defined |
| FR-022 | The system shall calculate and display completion percentage (Completed / Total × 100, to 1 decimal place). | High | REQ-6 | Defined |
| FR-023 | The system shall display a per-user workload breakdown within the progress summary. | Medium | REQ-6 | Defined |
| FR-024 | The system shall allow Team Leads and Project Managers to export the progress summary as PDF or CSV. | Medium | REQ-6 | Defined |
| FR-025 | The system shall send notifications for task assignment, reassignment, dependency blocking/unblocking, and status changes. | High | REQ-2, REQ-3, REQ-4 | Defined |

---

## 7. Data Requirements

### 7.1 Task Entity

| Field                  | Type        | Required | Validation Rules |
|------------------------|-------------|----------|-----------------|
| `task_id`              | String      | Yes (auto)| Format: `T` + 3-digit zero-padded integer (e.g., `T001`). Auto-generated; not user-editable. Must be unique across all tasks. |
| `title`                | String      | Yes      | Non-empty. Length: 3–200 characters. Must not contain only whitespace. |
| `description`          | String      | No       | Max 2000 characters. |
| `priority`             | Enum        | Yes      | Must be one of: `Low`, `Medium`, `High`. Case-sensitive. |
| `status`               | Enum        | Yes      | Must be one of: `To Do`, `In Progress`, `Blocked`, `Completed`. Default: `To Do`. Transitions enforced (see BR-009). |
| `assigned_user`        | String/FK   | No       | If provided, must reference an existing active team member. |
| `estimated_completion_date` | Date  | No       | ISO 8601 format `YYYY-MM-DD`. Must not be in the past at time of creation or update. Must be ≤ 10 years in the future. |
| `created_at`           | DateTime    | Yes (auto)| Set by system on creation. Not user-editable. |
| `updated_at`           | DateTime    | Yes (auto)| Updated by system on every modification. Not user-editable. |
| `dependencies`         | Array[FK]   | No       | Array of `task_id` references. No circular references permitted. |

### 7.2 Status History Entry

| Field             | Type     | Required | Validation Rules |
|-------------------|----------|----------|-----------------|
| `entry_id`        | String   | Yes (auto)| UUID, auto-generated. |
| `task_id`         | String FK| Yes      | Must reference an existing task. |
| `previous_status` | Enum     | Yes      | Valid status value. |
| `new_status`      | Enum     | Yes      | Valid status value. Must differ from `previous_status`. |
| `changed_by`      | String FK| Yes      | Must reference an authenticated user who performed the change. |
| `changed_at`      | DateTime | Yes (auto)| Set by system at time of change. |
| `note`            | String   | No       | Max 500 characters. |

### 7.3 Dependency Record

| Field          | Type     | Required | Validation Rules |
|----------------|----------|----------|-----------------|
| `dependency_id`| String   | Yes (auto)| UUID, auto-generated. |
| `task_id`      | String FK| Yes      | Must reference an existing task (the dependent task). |
| `depends_on`   | String FK| Yes      | Must reference an existing task (the upstream task). Must not equal `task_id`. Must not create a circular dependency. |
| `created_at`   | DateTime | Yes (auto)| Set by system. |
| `created_by`   | String FK| Yes      | Must reference an authenticated user. |

---

## 8. UI/UX Requirements

### 8.1 Task Creation Screen
- A single-page form with labelled fields: Title (text input), Description (textarea), Priority (dropdown), Assigned User (searchable dropdown, optional), Estimated Completion Date (date picker).
- All required fields are marked with a red asterisk (`*`).
- Inline validation messages appear beneath each field immediately on blur.
- A "Create Task" primary button submits the form. A "Cancel" secondary button discards changes and returns to the Task List.
- On success, a toast notification appears: *"Task [T-ID] created successfully."* and the user is redirected to the new task's detail view.

### 8.2 Task Detail View
- Displays all task fields in read mode by default.
- An "Edit" button (visible to permitted roles) switches fields to editable mode inline.
- A "Manage Dependencies" button opens a modal with a searchable task list.
- A "Update Status" button opens a dropdown showing only valid next states.
- An "Assign / Reassign" button (visible to Team Lead and Project Manager only) opens the assignment modal.
- A "Status History" tab displays chronological history entries in a table.

### 8.3 Task List Screen
- A table view with columns: Task ID, Title, Priority, Status, Assigned User, Due Date, Actions.
- A filter panel (collapsible) on the left/top containing filter controls for Status, Priority, Assigned User, and Due Date Range.
- An "Apply Filters" button and a "Clear Filters" link.
- Pagination controls at the bottom: page size selector (10/20/50), page navigation.
- Column header clicks toggle sort direction (↑/↓ indicator).
- An "Export CSV" button (visible to Team Lead / Project Manager).

### 8.4 Project Progress Summary Screen
- A summary card row at the top showing: Total, Completed (%), In Progress, Blocked, Pending counts.
- A progress bar showing completion percentage.
- A "Workload" table below showing per-user breakdown.
- A "Blocked Tasks" section listing blocked task IDs, titles, and their blocking dependency names.
- An "Export" dropdown button with options: PDF, CSV (visible to Team Lead / Project Manager).
- An optional date range filter to scope the summary.

---

## 9. Notification & Email Requirements

| NTF-ID | Trigger | Recipient(s) | Subject | Content |
|--------|---------|--------------|---------|---------|
| NTF-001 | Task created with an assigned user | Assigned user | `[ITMS] Task [T-ID] Assigned to You` | Task title, priority, due date, link to task detail. |
| NTF-002 | Task reassigned | New assignee | `[ITMS] Task [T-ID] Assigned to You` | Task title, priority, due date, name of previous assignee, link to task detail. |
| NTF-003 | Task reassigned | Previous assignee | `[ITMS] Task [T-ID] Has Been Reassigned` | Task title, name of new assignee, timestamp. |
| NTF-004 | Task status changed | Assigned user, Project Manager | `[ITMS] Task [T-ID] Status Updated` | Task title, previous status, new status, changed by, timestamp, optional note. |
| NTF-005 | Task becomes Blocked (dependency not met) | Assigned user of blocked task | `[ITMS] Task [T-ID] Is Now Blocked` | Task title, list of blocking upstream task IDs and titles. |
| NTF-006 | Task unblocked (all dependencies completed) | Assigned user of previously blocked task | `[ITMS] Task [T-ID] Is Now Unblocked` | Task title, message: *"All dependencies are met. This task is ready to start."* |
| NTF-007 | Dependency added to a task | Assigned user of the dependent task | `[ITMS] Task [T-ID] Has a New Dependency` | Dependent task title, upstream task ID and title. |

**Delivery**: All notifications are delivered as in-app notifications. Email delivery is optional and configurable per-user.

---

## 10. Error Handling Requirements

| ERR-ID | Scenario | User-Facing Message |
|--------|----------|---------------------|
| ERR-001 | Task title is empty or whitespace only | *"Task title is required and cannot be blank."* |
| ERR-002 | Task title exceeds 200 characters | *"Task title must be 200 characters or fewer."* |
| ERR-003 | Task title is fewer than 3 characters | *"Task title must be at least 3 characters."* |
| ERR-004 | Invalid priority value submitted | *"Priority must be one of: Low, Medium, High."* |
| ERR-005 | Invalid status value submitted | *"Status must be one of: To Do, In Progress, Blocked, Completed."* |
| ERR-006 | Estimated completion date is in the past | *"Estimated completion date cannot be in the past."* |
| ERR-007 | Estimated completion date format is invalid | *"Estimated completion date must be in YYYY-MM-DD format."* |
| ERR-008 | Assigned user does not exist or is inactive | *"Selected user not found or is no longer active."* |
| ERR-009 | Circular dependency detected | *"Circular dependency detected: [Task A ID] → [Task B ID]. Dependency not saved."* |
| ERR-010 | Dependency references a non-existent task | *"Dependency task [ID] not found."* |
| ERR-011 | Attempting to depend on self | *"A task cannot depend on itself."* |
| ERR-012 | Disallowed status transition attempted | *"Status change from [current status] to [requested status] is not permitted."* |
| ERR-013 | Developer attempts to reassign a task | *"You do not have permission to reassign tasks."* |
| ERR-014 | Assigning to a Completed task | *"Completed tasks cannot be reassigned."* |
| ERR-015 | Developer attempts to unblock a Blocked task | *"Blocked tasks can only be unblocked by a Team Lead or Project Manager."* |
| ERR-016 | Description exceeds 2000 characters | *"Description must be 2000 characters or fewer."* |
| ERR-017 | Status history note exceeds 500 characters | *"Note must be 500 characters or fewer."* |
| ERR-018 | Task ID format invalid on lookup | *"Task ID must be in the format T followed by digits (e.g., T001)."* |

---

## 11. Reporting Requirements

### Report 1 — Project Progress Summary Report

| Attribute     | Detail |
|---------------|--------|
| **Name**      | Project Progress Summary |
| **Trigger**   | On-demand (user navigates to summary view or exports) |
| **Data Fields** | Total tasks, Completed count & %, In Progress count, Blocked count, Pending count, Per-user: Assignee Name, Assigned count, Completed, In Progress, Blocked |
| **Filters**   | Date range (based on task due date) |
| **Sort**      | Per-user table sortable by any column |
| **Export Formats** | CSV, PDF |

### Report 2 — Task List Export

| Attribute     | Detail |
|---------------|--------|
| **Name**      | Filtered Task List |
| **Trigger**   | On-demand (Team Lead / Project Manager clicks Export CSV) |
| **Data Fields** | Task ID, Title, Description, Priority, Status, Assigned User, Due Date, Created At, Updated At |
| **Filters**   | All task list filters (Status, Priority, Assigned User, Due Date Range) applied at time of export |
| **Sort**      | Matches current sort order in the UI |
| **Export Formats** | CSV |

### Report 3 — Status History Audit Log

| Attribute     | Detail |
|---------------|--------|
| **Name**      | Task Status History Audit |
| **Trigger**   | On-demand (via task detail view, Status History tab) |
| **Data Fields** | Entry ID, Task ID, Task Title, Previous Status, New Status, Changed By, Changed At, Note |
| **Filters**   | By Task ID; optionally by date range and changed-by user |
| **Export Formats** | CSV (Team Lead / Project Manager only) |

---

## 12. Constraints & Assumptions

### Constraints
- **C-001**: Task IDs are system-generated and immutable once assigned.
- **C-002**: Status transitions must follow the allowed transition map (BR-009); no arbitrary status jumps permitted.
- **C-003**: The system supports a maximum of 50 dependency links per task.
- **C-004**: Notification delivery is best-effort; the system must not prevent task operations if a notification fails to send.
- **C-005**: Export operations (CSV/PDF) are limited to a maximum of 10,000 rows per export.
- **C-006**: Pagination default is 20 items per page; user may select 10, 20, or 50.

### Assumptions
- **A-001**: All users are pre-provisioned; this FRD does not cover self-registration or user management beyond assignment.
- **A-002**: The system operates in a single-project context for the MVP; multi-project support is out of scope.
- **A-003**: Dates are stored and displayed in UTC; localisation of date display is out of scope for MVP.
- **A-004**: "Active" team member means the user account is not deactivated or deleted.
- **A-005**: Duplicate task titles within the same project are permitted (they are differentiated by Task ID).
- **A-006**: The progress summary always reflects the current state at time of access, not a point-in-time snapshot.

---

## Appendix — Business Rules Summary

| BR-ID  | Rule |
|--------|------|
| BR-001 | Task title is mandatory and must be between 3 and 200 characters. |
| BR-002 | Priority must be Low, Medium, or High. |
| BR-003 | Task ID is auto-generated by the system and cannot be manually set. |
| BR-004 | Only Team Leads and Project Managers may assign or reassign tasks to other users. |
| BR-005 | An assignment change-log entry must be created for every assignment event. |
| BR-006 | A task cannot depend on itself. |
| BR-007 | Circular dependencies are not permitted. |
| BR-008 | A task with at least one incomplete upstream dependency must have status Blocked. |
| BR-009 | Allowed status transitions: To Do → In Progress; In Progress → Completed; In Progress → Blocked; Blocked → In Progress (Team Lead/PM only); any status → To Do (Team Lead/PM only with override). |
| BR-010 | Every status change must produce a status history record. |
| BR-011 | Status history records are immutable once written. |
| BR-012 | Task list filters apply with AND logic across all selected criteria. |
| BR-013 | Completion percentage = (Completed Tasks / Total Tasks) × 100, rounded to 1 decimal place. Zero tasks = 0%. |
