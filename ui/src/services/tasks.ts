import apiClient from './api';
import type {
  ApiResponse,
  Task,
  CreateTaskPayload,
  UpdateTaskStatusPayload,
  TaskStatusHistory,
  TaskDependency,
  AddDependencyPayload,
} from '../types';

/** UC-005 — GET /tasks  (list & filter) */
export async function getTasks(params?: {
  status?: string;
  priority?: string;
  assignedUserId?: string;
}): Promise<Task[]> {
  const res = await apiClient.get<ApiResponse<Task[]>>('/tasks', { params });
  return res.data.data;
}

/** UC-001 — GET /tasks/:id */
export async function getTaskById(id: string): Promise<Task> {
  const res = await apiClient.get<ApiResponse<Task>>(`/tasks/${id}`);
  return res.data.data;
}

/** UC-001 — POST /tasks */
export async function createTask(payload: CreateTaskPayload): Promise<Task> {
  const res = await apiClient.post<ApiResponse<Task>>('/tasks', payload);
  return res.data.data;
}

/** UC-004 — PATCH /tasks/:id/status */
export async function updateTaskStatus(
  id: string,
  payload: UpdateTaskStatusPayload
): Promise<Task> {
  const res = await apiClient.patch<ApiResponse<Task>>(
    `/tasks/${id}/status`,
    payload
  );
  return res.data.data;
}

/** UC-004 — GET /tasks/:id/history */
export async function getTaskHistory(
  id: string
): Promise<TaskStatusHistory[]> {
  const res = await apiClient.get<ApiResponse<TaskStatusHistory[]>>(
    `/tasks/${id}/history`
  );
  return res.data.data;
}

/** UC-003 — GET /tasks/:id/dependencies */
export async function getTaskDependencies(
  id: string
): Promise<TaskDependency[]> {
  const res = await apiClient.get<ApiResponse<TaskDependency[]>>(
    `/tasks/${id}/dependencies`
  );
  return res.data.data;
}

/** UC-003 — POST /tasks/:id/dependencies */
export async function addTaskDependency(
  id: string,
  payload: AddDependencyPayload
): Promise<TaskDependency> {
  const res = await apiClient.post<ApiResponse<TaskDependency>>(
    `/tasks/${id}/dependencies`,
    payload
  );
  return res.data.data;
}

/** UC-003 — DELETE /tasks/:id/dependencies/:depId */
export async function removeTaskDependency(
  taskId: string,
  depId: string
): Promise<void> {
  await apiClient.delete(`/tasks/${taskId}/dependencies/${depId}`);
}
