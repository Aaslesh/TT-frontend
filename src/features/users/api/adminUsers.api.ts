import { api } from '@/lib/axios'
import type { ApiResponse, PagedResponse, Role, User } from '@/types/api'

export interface CreateUserPayload {
  name: string
  email: string
  password: string
  role: Role
}

export interface AdminUserFilters {
  page?: number
  size?: number
  role?: Role
  active?: boolean
  sortBy?: string
}

export const adminUsersApi = {
  getUsers: async (filters: AdminUserFilters = {}): Promise<PagedResponse<User>> => {
    const res = await api.get<ApiResponse<PagedResponse<User>>>('/admin/users', {
      params: filters,
    })
    return res.data.data
  },

  createUser: async (payload: CreateUserPayload): Promise<User> => {
    const res = await api.post<ApiResponse<User>>('/admin/users', payload)
    return res.data.data
  },

  updateRole: async (userId: number, role: Role): Promise<User> => {
    const res = await api.patch<ApiResponse<User>>(`/admin/users/${userId}/role`, { role })
    return res.data.data
  },

  updateStatus: async (userId: number, active: boolean): Promise<User> => {
    const res = await api.patch<ApiResponse<User>>(`/admin/users/${userId}/status`, { active })
    return res.data.data
  },
}
