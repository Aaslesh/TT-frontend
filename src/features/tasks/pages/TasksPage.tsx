import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import {
  Calendar,
  AlertCircle,
  FolderKanban,
  UserCheck,
  Clock,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Button } from '@/components/ui/button'
import { TaskDetailModal } from '../components/TaskDetailModal'
import { TaskFormModal } from '../components/TaskFormModal'
import { tasksApi, type Task, type TaskPriority, type TaskStatus } from '../api/tasks.api'
import { formatDate } from '@/lib/utils'

export function TasksPage() {
  const [tab, setTab] = useState<'my' | 'overdue'>('my')
  const [statusFilter, setStatusFilter] = useState<TaskStatus | undefined>(undefined)
  const [priorityFilter, setPriorityFilter] = useState<TaskPriority | undefined>(undefined)
  const [page, setPage] = useState(0)

  // Modals
  const [detailModalOpen, setDetailModalOpen] = useState(false)
  const [selectedTask, setSelectedTask] = useState<Task | null>(null)
  const [editModalOpen, setEditModalOpen] = useState(false)

  // Fetch Tasks based on active tab
  const { data, isLoading } = useQuery({
    queryKey: ['tasks-list', { tab, page, status: statusFilter, priority: priorityFilter }],
    queryFn: () => {
      if (tab === 'overdue') {
        return tasksApi.getOverdueTasks(page, 15)
      }
      return tasksApi.getMyTasks({
        page,
        size: 15,
        status: statusFilter,
        priority: priorityFilter,
      })
    },
  })

  const tasks = data?.content || []

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Tasks</h1>
          <p className="text-muted-foreground text-sm">
            Personal workload and overdue deliverables across all workspaces.
          </p>
        </div>

        {/* Tab selection */}
        <div className="flex items-center bg-muted/60 p-1 rounded-lg border text-xs" role="tablist" aria-label="Task views">
          <button
            role="tab"
            aria-selected={tab === 'my'}
            onClick={() => {
              setTab('my')
              setPage(0)
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md font-medium transition-all ${
              tab === 'my'
                ? 'bg-background text-foreground shadow-xs'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <UserCheck className="h-3.5 w-3.5" /> My Tasks
          </button>
          <button
            role="tab"
            aria-selected={tab === 'overdue'}
            onClick={() => {
              setTab('overdue')
              setPage(0)
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md font-medium transition-all ${
              tab === 'overdue'
                ? 'bg-background text-foreground shadow-xs text-rose-600 dark:text-rose-400'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Clock className="h-3.5 w-3.5" /> Overdue Tasks
          </button>
        </div>
      </div>

      {/* Filter Bar (for My Tasks) */}
      {tab === 'my' && (
        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label="Filter tasks by status"
            value={statusFilter || ''}
            onChange={(e) => {
              setStatusFilter((e.target.value as TaskStatus) || undefined)
              setPage(0)
            }}
            className="h-8 rounded-md border border-input bg-background px-2.5 text-xs text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
          >
            <option value="">All Statuses</option>
            <option value="TODO">To Do</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="DONE">Done</option>
          </select>

          <select
            aria-label="Filter tasks by priority"
            value={priorityFilter || ''}
            onChange={(e) => {
              setPriorityFilter((e.target.value as TaskPriority) || undefined)
              setPage(0)
            }}
            className="h-8 rounded-md border border-input bg-background px-2.5 text-xs text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
          >
            <option value="">All Priorities</option>
            <option value="HIGH">High</option>
            <option value="MEDIUM">Medium</option>
            <option value="LOW">Low</option>
          </select>
        </div>
      )}

      {/* Task List Table */}
      {isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-12 rounded-lg" />
          ))}
        </div>
      ) : (
        <Card className="border-border/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs" aria-label="Task Directory">
              <thead className="bg-muted/40 border-b text-muted-foreground uppercase font-medium">
                <tr>
                  <th scope="col" className="px-4 py-3">Task</th>
                  <th scope="col" className="px-4 py-3">Project</th>
                  <th scope="col" className="px-4 py-3">Status</th>
                  <th scope="col" className="px-4 py-3">Priority</th>
                  <th scope="col" className="px-4 py-3">Assignee</th>
                  <th scope="col" className="px-4 py-3">Due Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {tasks.length > 0 ? (
                  tasks.map((task) => (
                    <tr
                      key={task.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => {
                        setSelectedTask(task)
                        setDetailModalOpen(true)
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault()
                          setSelectedTask(task)
                          setDetailModalOpen(true)
                        }
                      }}
                      className="hover:bg-muted/30 transition-colors cursor-pointer focus-visible:outline-none focus-visible:bg-muted/40"
                    >
                      <td className="px-4 py-3 font-semibold text-foreground">{task.title}</td>
                      <td className="px-4 py-3 text-muted-foreground font-medium">
                        <span className="flex items-center gap-1.5">
                          <FolderKanban className="h-3.5 w-3.5 text-primary" />
                          {task.projectTitle || task.projectName || 'Project'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant="secondary" className="text-[10px]">
                          {task.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <Badge
                          variant={task.priority === 'HIGH' ? 'destructive' : task.priority === 'MEDIUM' ? 'warning' : 'secondary'}
                          className="text-[10px]"
                        >
                          {task.priority}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">{task.assignee?.name || task.assigneeName || 'Unassigned'}</td>
                      <td className="px-4 py-3 text-muted-foreground flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        <span>{formatDate(task.dueDate)}</span>
                        {task.overdue && (
                          <span className="text-rose-500 font-bold ml-1 text-[10px] flex items-center gap-0.5">
                            <AlertCircle className="h-2.5 w-2.5" /> (Overdue)
                          </span>
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="text-center py-10 text-muted-foreground">
                      No tasks found for the selected view.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Pagination */}
      {data && data.totalPages > 1 && (
        <div className="flex items-center justify-between border-t pt-4 text-xs text-muted-foreground">
          <span>
            Page {data.pageNumber + 1} of {data.totalPages} ({data.totalElements} tasks)
          </span>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={data.pageNumber === 0}
              onClick={() => setPage(page - 1)}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={data.last}
              onClick={() => setPage(page + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      )}

      {/* Task Detail Modal */}
      <TaskDetailModal
        open={detailModalOpen}
        onOpenChange={setDetailModalOpen}
        task={selectedTask}
        onEditTask={(task) => {
          setSelectedTask(task)
          setEditModalOpen(true)
        }}
        onTaskDeleted={() => setSelectedTask(null)}
      />

      {/* Task Edit Modal */}
      {selectedTask && (
        <TaskFormModal
          open={editModalOpen}
          onOpenChange={setEditModalOpen}
          projectId={selectedTask.projectId}
          initialData={selectedTask}
          onSubmit={async () => {
            setEditModalOpen(false)
          }}
          isSubmitting={false}
        />
      )}
    </div>
  )
}
