import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import type { ProjectStatistics } from '../api/dashboard.api'

interface ProjectBreakdownProps {
  projects?: ProjectStatistics[]
}

export function ProjectBreakdown({ projects }: ProjectBreakdownProps) {
  if (!projects || projects.length === 0) {
    return (
      <Card className="border-border/80 shadow-xs">
        <CardHeader>
          <CardTitle className="text-base font-semibold">Project Performance</CardTitle>
          <CardDescription className="text-xs">Task metrics across active projects</CardDescription>
        </CardHeader>
        <CardContent className="h-64 flex items-center justify-center text-sm text-muted-foreground">
          No projects found
        </CardContent>
      </Card>
    )
  }

  const data = projects.map((p) => ({
    name: p.projectName.length > 15 ? p.projectName.substring(0, 15) + '...' : p.projectName,
    Completed: p.completedTasks,
    Pending: p.todoTasks + p.inProgressTasks,
    Overdue: p.overdueTasks,
  }))

  return (
    <Card className="border-border/80 shadow-xs">
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-semibold">Project Performance</CardTitle>
        <CardDescription className="text-xs">Task completion status per project</CardDescription>
      </CardHeader>
      <CardContent className="h-64 pt-2">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.5} />
            <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} />
            <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} allowDecimals={false} />
            <Tooltip
              contentStyle={{
                backgroundColor: 'hsl(var(--popover))',
                borderColor: 'hsl(var(--border))',
                borderRadius: '8px',
                fontSize: '12px',
                color: 'hsl(var(--popover-foreground))',
              }}
            />
            <Bar dataKey="Completed" fill="#10b981" radius={[4, 4, 0, 0]} stackId="a" />
            <Bar dataKey="Pending" fill="#f59e0b" radius={[4, 4, 0, 0]} stackId="a" />
            <Bar dataKey="Overdue" fill="#ef4444" radius={[4, 4, 0, 0]} stackId="a" />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}

