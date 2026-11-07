import { useQuery } from '@tanstack/react-query'
import {
  CheckCircle2,
  Clock,
  AlertTriangle,
  FolderKanban,
  UserCheck,
  ListTodo,
} from 'lucide-react'
import { dashboardApi } from '../api/dashboard.api'
import { MetricCard } from '../components/MetricCard'
import { TaskDistributionChart } from '../components/TaskDistributionChart'
import { ProjectBreakdown } from '../components/ProjectBreakdown'
import { Skeleton } from '@/components/ui/skeleton'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

export function DashboardPage() {
  const { data: summary, isLoading: isSummaryLoading } = useQuery({
    queryKey: ['dashboard', 'summary'],
    queryFn: () => dashboardApi.getSummary(),
  })

  const { data: myTasks, isLoading: isMyTasksLoading } = useQuery({
    queryKey: ['dashboard', 'my-tasks'],
    queryFn: () => dashboardApi.getMyTasksSummary(),
  })

  const { data: projectStats, isLoading: isStatsLoading } = useQuery({
    queryKey: ['dashboard', 'project-stats'],
    queryFn: () => dashboardApi.getProjectStatistics(),
  })

  if (isSummaryLoading || isMyTasksLoading || isStatsLoading) {
    return (
      <div className="space-y-6">
        <div>
          <Skeleton className="h-8 w-48 mb-2" />
          <Skeleton className="h-4 w-72" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          <Skeleton className="h-80 rounded-xl" />
          <Skeleton className="h-80 rounded-xl" />
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Workspace Overview</h1>
        <p className="text-muted-foreground text-sm">
          Real-time metrics, project progression, and task assignment health.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="Total Tasks"
          value={summary?.totalTasks ?? 0}
          description="Across all accessible projects"
          icon={ListTodo}
          iconColor="text-sky-500"
        />

        <MetricCard
          title="In Progress"
          value={summary?.inProgressTasks ?? 0}
          description="Active workflow items"
          icon={Clock}
          iconColor="text-amber-500"
        />

        <MetricCard
          title="Completed"
          value={summary?.completedTasks ?? 0}
          description="Successfully finished tasks"
          icon={CheckCircle2}
          iconColor="text-emerald-500"
        />

        <MetricCard
          title="Overdue Tasks"
          value={summary?.overdueTasks ?? 0}
          description="Past due deadline items"
          icon={AlertTriangle}
          iconColor="text-rose-500"
        />
      </div>

      {/* Personal Assignment Banner */}
      <Card className="border-border/80 bg-gradient-to-r from-primary/5 via-background to-background shadow-xs">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <UserCheck className="h-4 w-4 text-primary" />
              <CardTitle className="text-base font-semibold">Your Assigned Tasks</CardTitle>
            </div>
            <Badge variant="outline" className="text-xs">
              Personal Workload
            </Badge>
          </div>
          <CardDescription className="text-xs">
            Summary of tasks assigned to your account
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 text-center">
            <div className="rounded-lg bg-card/60 p-3 border border-border/50">
              <p className="text-xs text-muted-foreground">Assigned</p>
              <p className="text-xl font-bold">{myTasks?.totalTasks ?? 0}</p>
            </div>
            <div className="rounded-lg bg-card/60 p-3 border border-border/50">
              <p className="text-xs text-muted-foreground">To Do</p>
              <p className="text-xl font-bold">{myTasks?.todoTasks ?? 0}</p>
            </div>
            <div className="rounded-lg bg-card/60 p-3 border border-border/50">
              <p className="text-xs text-muted-foreground">In Progress</p>
              <p className="text-xl font-bold text-amber-500">{myTasks?.inProgressTasks ?? 0}</p>
            </div>
            <div className="rounded-lg bg-card/60 p-3 border border-border/50">
              <p className="text-xs text-muted-foreground">Completed</p>
              <p className="text-xl font-bold text-emerald-500">{myTasks?.completedTasks ?? 0}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Charts Grid */}
      <div className="grid gap-6 md:grid-cols-2">
        <TaskDistributionChart summary={summary} />
        <ProjectBreakdown projects={projectStats} />
      </div>

      {/* Project Statistics Table */}
      {projectStats && projectStats.length > 0 && (
        <Card className="border-border/80 shadow-xs">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <FolderKanban className="h-4 w-4 text-primary" />
              <CardTitle className="text-base font-semibold">Active Project Summary</CardTitle>
            </div>
            <CardDescription className="text-xs">
              Completion rates and task statuses per project
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs" aria-label="Active Project Summary">
                <thead className="bg-muted/40 border-y text-muted-foreground uppercase font-medium">
                  <tr>
                    <th scope="col" className="px-4 py-2.5">Project Name</th>
                    <th scope="col" className="px-4 py-2.5">Status</th>
                    <th scope="col" className="px-4 py-2.5 text-center">Total</th>
                    <th scope="col" className="px-4 py-2.5 text-center">Done</th>
                    <th scope="col" className="px-4 py-2.5 text-center">Pending</th>
                    <th scope="col" className="px-4 py-2.5 text-center">Overdue</th>
                    <th scope="col" className="px-4 py-2.5 text-right">Completion</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {projectStats.map((p) => (
                    <tr key={p.projectId} className="hover:bg-muted/20 transition-colors">
                      <td className="px-4 py-3 font-semibold text-foreground">{p.projectName}</td>
                      <td className="px-4 py-3">
                        <Badge
                          variant={p.projectStatus === 'ACTIVE' ? 'success' : 'secondary'}
                          className="text-[10px]"
                        >
                          {p.projectStatus}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-center">{p.totalTasks}</td>
                      <td className="px-4 py-3 text-center font-medium text-emerald-600 dark:text-emerald-400">
                        {p.completedTasks}
                      </td>
                      <td className="px-4 py-3 text-center">{p.todoTasks + p.inProgressTasks}</td>
                      <td className="px-4 py-3 text-center font-medium text-rose-500">
                        {p.overdueTasks}
                      </td>
                      <td className="px-4 py-3 text-right font-semibold">
                        {Math.round(p.completionRate || 0)}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

