import { api } from '@/lib/axios'
import type { ApiResponse } from '@/types/api'

export interface DashboardSummary {
  totalTasks: number
  pendingTasks: number
  completedTasks: number
  overdueTasks: number
  todoTasks: number
  inProgressTasks: number
}

export interface ProjectStatistics {
  projectId: number
  projectName: string
  projectStatus: 'ACTIVE' | 'ARCHIVED'
  totalTasks: number
  todoTasks: number
  inProgressTasks: number
  completedTasks: number
  overdueTasks: number
  completionRate: number
}

export const dashboardApi = {
  getSummary: async (projectId?: number): Promise<DashboardSummary> => {
    const params = projectId ? { projectId } : {}
    const res = await api.get<ApiResponse<DashboardSummary>>('/dashboard/summary', { params })
    return res.data.data
  },

  getMyTasksSummary: async (): Promise<DashboardSummary> => {
    const res = await api.get<ApiResponse<DashboardSummary>>('/dashboard/my-tasks')
    return res.data.data
  },

  getProjectStatistics: async (): Promise<ProjectStatistics[]> => {
    const res = await api.get<ApiResponse<ProjectStatistics[]>>('/dashboard/project-statistics')
    return res.data.data
  },
}

