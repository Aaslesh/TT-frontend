export interface ApiResponse<T> {
  success: boolean
  message: string
  data: T
}

export interface PagedResponse<T> {
  content: T[]
  pageNumber: number
  pageSize: number
  totalElements: number
  totalPages: number
  last: boolean
}

export interface ApiErrorResponse {
  timestamp?: string | number
  status?: number
  error?: string
  message: string
  path?: string
  errors?: Array<{
    field: string
    message: string
  }>
  validationErrors?: Array<{
    field: string
    rejectedValue?: any
    message: string
  }>
}

export type Role = 'ADMIN' | 'USER'

export interface User {
  id: number
  email: string
  name?: string
  fullName?: string
  role: Role
  active: boolean
  createdAt?: string
}

export interface AuthTokens {
  accessToken: string
  refreshToken: string
  tokenType: string
  expiresIn: number
}

export interface AuthResponse extends AuthTokens {
  user: User
}
