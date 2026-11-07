import { api } from '@/lib/axios'
import type { ApiResponse } from '@/types/api'

export interface Comment {
  id: number
  taskId: number
  userId: number
  userName: string
  content: string
  createdAt: string
  updatedAt: string
}

export const commentsApi = {
  getComments: async (taskId: number): Promise<Comment[]> => {
    const res = await api.get<ApiResponse<Comment[]>>(`/tasks/${taskId}/comments`)
    return res.data.data
  },

  createComment: async (taskId: number, content: string): Promise<Comment> => {
    const res = await api.post<ApiResponse<Comment>>(`/tasks/${taskId}/comments`, { content })
    return res.data.data
  },

  updateComment: async (commentId: number, content: string): Promise<Comment> => {
    const res = await api.put<ApiResponse<Comment>>(`/comments/${commentId}`, { content })
    return res.data.data
  },

  deleteComment: async (commentId: number): Promise<void> => {
    await api.delete<ApiResponse<void>>(`/comments/${commentId}`)
  },
}

