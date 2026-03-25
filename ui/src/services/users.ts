import apiClient from './api';
import type { ApiResponse, User } from '../types';

/** GET /users — list all team members (used to populate assignment dropdowns) */
export async function getUsers(): Promise<User[]> {
  const res = await apiClient.get<ApiResponse<User[]>>('/users');
  return res.data.data;
}

/** GET /users/:id */
export async function getUserById(id: string): Promise<User> {
  const res = await apiClient.get<ApiResponse<User>>(`/users/${id}`);
  return res.data.data;
}
