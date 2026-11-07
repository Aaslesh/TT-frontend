import { api } from '@/lib/axios'
import type { ApiResponse, PagedResponse, Role } from '@/types/api'

export interface Project {
  id: number
  name: string
  description?: string
  archived?: boolean
  status?: 'ACTIVE' | 'ARCHIVED'
  startDate?: string
  deadline?: string
  createdBy?: {
    id: number
    name: string
    email: string
    role: Role
  }
  createdById?: number
  createdByName?: string
  createdAt?: string
  updatedAt?: string
}

export interface ProjectMember {
  id: number
  projectId: number
  user?: {
    id: number
    name: string
    email: string
    role: Role
    active: boolean
  }
  userId?: number
  userName?: string
  userEmail?: string
  userRole?: Role
  joinedAt?: string
}

export interface CreateProjectPayload {
  name: string
  description?: string
  startDate?: string
  deadline?: string
}

export interface UpdateProjectPayload {
  name: string
  description?: string
  startDate?: string
  deadline?: string
}

export interface ProjectFilters {
  page?: number
  size?: number
  status?: 'ACTIVE' | 'ARCHIVED'
  search?: string
  sortBy?: string
}

export const projectsApi = {
  getProjects: async (filters: ProjectFilters = {}): Promise<PagedResponse<Project>> => {
    const res = await api.get<ApiResponse<PagedResponse<Project>>>('/projects', {
      params: filters,
    })
    return res.data.data
  },

  getProjectById: async (id: number): Promise<Project> => {
    const res = await api.get<ApiResponse<Project>>(`/projects/${id}`)
    return res.data.data
  },

  createProject: async (payload: CreateProjectPayload): Promise<Project> => {
    const res = await api.post<ApiResponse<Project>>('/projects', payload)
    return res.data.data
  },

  updateProject: async (id: number, payload: UpdateProjectPayload): Promise<Project> => {
    const res = await api.put<ApiResponse<Project>>(`/projects/${id}`, payload)
    return res.data.data
  },

  archiveProject: async (id: number): Promise<Project> => {
    const res = await api.put<ApiResponse<Project>>(`/projects/${id}/archive`)
    return res.data.data
  },

  restoreProject: async (id: number): Promise<Project> => {
    const res = await api.put<ApiResponse<Project>>(`/projects/${id}/restore`)
    return res.data.data
  },

  getMembers: async (projectId: number): Promise<ProjectMember[]> => {
    const res = await api.get<ApiResponse<ProjectMember[]>>(`/projects/${projectId}/members`)
    return res.data.data
  },

  addMember: async (projectId: number, userId: number): Promise<ProjectMember> => {
    const res = await api.post<ApiResponse<ProjectMember>>(`/projects/${projectId}/members`, {
      userId,
    })
    return res.data.data
  },

  removeMember: async (projectId: number, userId: number): Promise<void> => {
    await api.delete<ApiResponse<void>>(`/projects/${projectId}/members/${userId}`)
  },
}
