import { api } from '@/lib/axios'
import type { ApiResponse, AuthResponse, User } from '@/types/api'

export interface LoginPayload {
  email: string
  password: string
}

export interface RegisterPayload {
  name: string
  email: string
  password: string
}

export interface UpdateProfilePayload {
  name?: string
  fullName?: string
  email: string
}

export const authApi = {
  login: async (payload: LoginPayload): Promise<AuthResponse> => {
    const res = await api.post<ApiResponse<AuthResponse>>('/auth/login', payload)
    return res.data.data
  },

  register: async (payload: RegisterPayload): Promise<AuthResponse> => {
    const res = await api.post<ApiResponse<AuthResponse>>('/auth/register', payload)
    return res.data.data
  },

  logout: async (refreshToken?: string | null): Promise<void> => {
    if (refreshToken) {
      try {
        await api.post<ApiResponse<void>>('/auth/logout', { refreshToken })
      } catch {
        // Continue client-side logout even if server fails
      }
    }
  },

  getMe: async (): Promise<User> => {
    const res = await api.get<ApiResponse<User>>('/auth/me')
    return res.data.data
  },

  updateProfile: async (payload: UpdateProfilePayload): Promise<User> => {
    const res = await api.put<ApiResponse<User>>('/users/me', {
      name: payload.name || payload.fullName,
      email: payload.email,
    })
    return res.data.data
  },
}
