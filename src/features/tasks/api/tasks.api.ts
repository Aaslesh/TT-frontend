import { api } from '@/lib/axios'
import type { ApiResponse, PagedResponse, Role } from '@/types/api'

export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'DONE'
export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH'

export interface Task {
  id: number
  projectId: number
  projectTitle?: string
  projectName?: string
  title: string
  description?: string
  status: TaskStatus
  priority: TaskPriority
  dueDate?: string
  overdue: boolean
  assignee?: {
    id: number
    name: string
    email: string
    role: Role
  }
  assigneeId?: number
  assigneeName?: string
  createdBy?: {
    id: number
    name: string
    email: string
  }
  createdById?: number
  createdByName?: string
  createdAt?: string
  updatedAt?: string
}

export interface CreateTaskPayload {
  title: string
  description?: string
  priority: TaskPriority
  dueDate?: string
  assigneeId?: number
}

export interface UpdateTaskPayload {
  title: string
  description?: string
  priority: TaskPriority
  status: TaskStatus
  dueDate?: string
  assigneeId?: number
}

export interface TaskFilters {
  projectId?: number
  status?: TaskStatus
  priority?: TaskPriority
  assigneeId?: number
  overdue?: boolean
  search?: string
  page?: number
  size?: number
  sortBy?: string
}

export const tasksApi = {
  getProjectTasks: async (projectId: number, filters: TaskFilters = {}): Promise<PagedResponse<Task>> => {
    const res = await api.get<ApiResponse<PagedResponse<Task>>>(`/projects/${projectId}/tasks`, {
      params: filters,
    })
    return res.data.data
  },

  getTaskById: async (taskId: number): Promise<Task> => {
    const res = await api.get<ApiResponse<Task>>(`/tasks/${taskId}`)
    return res.data.data
  },

  getMyTasks: async (filters: TaskFilters = {}): Promise<PagedResponse<Task>> => {
    const res = await api.get<ApiResponse<PagedResponse<Task>>>('/tasks/my-tasks', {
      params: {
        page: filters.page,
        size: filters.size,
        status: filters.status,
        priority: filters.priority,
        overdue: filters.overdue,
        sortBy: filters.sortBy,
      },
    })
    return res.data.data
  },

  getOverdueTasks: async (page = 0, size = 15): Promise<PagedResponse<Task>> => {
    const res = await api.get<ApiResponse<PagedResponse<Task>>>('/tasks/overdue', {
      params: { page, size },
    })
    return res.data.data
  },

  createTask: async (projectId: number, payload: CreateTaskPayload): Promise<Task> => {
    const res = await api.post<ApiResponse<Task>>(`/projects/${projectId}/tasks`, payload)
    return res.data.data
  },

  updateTask: async (taskId: number, payload: UpdateTaskPayload): Promise<Task> => {
    const res = await api.put<ApiResponse<Task>>(`/tasks/${taskId}`, payload)
    return res.data.data
  },

  updateTaskStatus: async (taskId: number, status: TaskStatus): Promise<Task> => {
    const res = await api.patch<ApiResponse<Task>>(`/tasks/${taskId}/status`, { status })
    return res.data.data
  },

  deleteTask: async (taskId: number): Promise<void> => {
    await api.delete<ApiResponse<void>>(`/tasks/${taskId}`)
  },
}
