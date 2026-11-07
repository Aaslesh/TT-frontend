import { api } from '@/lib/axios'
import type { ApiResponse, PagedResponse } from '@/types/api'

export interface TaskActivity {
  id: number
  taskId: number
  userId: number
  userName: string
  action: string
  fieldName?: string
  oldValue?: string
  newValue?: string
  createdAt: string
}

export const activityApi = {
  getTaskActivities: async (taskId: number, page = 0, size = 20): Promise<PagedResponse<TaskActivity>> => {
    const res = await api.get<ApiResponse<PagedResponse<TaskActivity>>>(`/tasks/${taskId}/activity`, {
      params: { page, size, sortBy: 'createdAt', direction: 'DESC' },
    })
    return res.data.data
  },
}

