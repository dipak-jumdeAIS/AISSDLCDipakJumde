// ---------------------------------------------------------------------------
// API Response Envelope
// Mirrors the { success, data, error, meta } shape returned by every endpoint.
// ---------------------------------------------------------------------------

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  error: string | null;
  meta?: ApiMeta;
}

export interface ApiMeta {
  total?: number;
  page?: number;
  limit?: number;
  [key: string]: unknown;
}

// ---------------------------------------------------------------------------
// Domain Enums
// ---------------------------------------------------------------------------

export type TaskStatus = 'TO_DO' | 'IN_PROGRESS' | 'COMPLETED' | 'BLOCKED';

export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH';

export type UserRole =
  | 'PROJECT_MANAGER'
  | 'TEAM_LEAD'
  | 'DEVELOPER'
  | 'QA_ENGINEER';

// ---------------------------------------------------------------------------
// Task  (mirrors src/data/tasks.json)
// ---------------------------------------------------------------------------

export interface Task {
  id: string;
  title: string;
  description: string;
  priority: TaskPriority;
  status: TaskStatus;
  assignedUserId: string | null;
  estimatedCompletionDate: string; // ISO date string YYYY-MM-DD
  completedAt: string | null;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTaskPayload {
  title: string;
  description?: string;
  priority: TaskPriority;
  assignedUserId?: string;
  estimatedCompletionDate: string;
}

export interface UpdateTaskStatusPayload {
  status: TaskStatus;
  note?: string;
}

// ---------------------------------------------------------------------------
// User  (mirrors src/data/users.json)
// ---------------------------------------------------------------------------

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  department: string;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

// ---------------------------------------------------------------------------
// Task Status History  (mirrors src/data/task_status_history.json)
// ---------------------------------------------------------------------------

export interface TaskStatusHistory {
  id: string;
  taskId: string;
  previousStatus: TaskStatus;
  newStatus: TaskStatus;
  changedBy: string; // User ID
  changedAt: string;
  note: string | null;
}

// ---------------------------------------------------------------------------
// Task Dependency  (mirrors src/data/task_dependencies.json)
// ---------------------------------------------------------------------------

export interface TaskDependency {
  id: string;
  taskId: string;
  dependsOnTaskId: string;
  createdBy: string;
  createdAt: string;
}

export interface AddDependencyPayload {
  dependsOnTaskId: string;
}
