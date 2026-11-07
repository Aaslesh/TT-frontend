import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import type { DashboardSummary } from '../api/dashboard.api'

interface TaskDistributionChartProps {
  summary?: DashboardSummary
}

const COLORS = {
  todo: '#64748b',       // slate-500
  inProgress: '#f59e0b', // amber-500
  completed: '#10b981',  // emerald-500
  overdue: '#ef4444',    // red-500
}

export function TaskDistributionChart({ summary }: TaskDistributionChartProps) {
  if (!summary || summary.totalTasks === 0) {
    return (
      <Card className="border-border/80 shadow-xs">
        <CardHeader>
          <CardTitle className="text-base font-semibold">Status Distribution</CardTitle>
          <CardDescription className="text-xs">Visual breakdown of active tasks</CardDescription>
        </CardHeader>
        <CardContent className="h-64 flex items-center justify-center text-sm text-muted-foreground">
          No task data available
        </CardContent>
      </Card>
    )
  }

  const data = [
    { name: 'To Do', value: summary.todoTasks, color: COLORS.todo },
    { name: 'In Progress', value: summary.inProgressTasks, color: COLORS.inProgress },
    { name: 'Completed', value: summary.completedTasks, color: COLORS.completed },
    { name: 'Overdue', value: summary.overdueTasks, color: COLORS.overdue },
  ].filter((item) => item.value > 0)

  return (
    <Card className="border-border/80 shadow-xs">
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-semibold">Status Distribution</CardTitle>
        <CardDescription className="text-xs">Real-time breakdown of tasks</CardDescription>
      </CardHeader>
      <CardContent className="h-64 pt-2">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              innerRadius={55}
              outerRadius={80}
              paddingAngle={4}
              dataKey="value"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: 'hsl(var(--popover))',
                borderColor: 'hsl(var(--border))',
                borderRadius: '8px',
                fontSize: '12px',
                color: 'hsl(var(--popover-foreground))',
              }}
            />
            <Legend
              verticalAlign="bottom"
              height={36}
              iconType="circle"
              wrapperStyle={{ fontSize: '12px' }}
            />
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}

