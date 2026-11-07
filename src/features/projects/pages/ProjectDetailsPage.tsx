import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  ArrowLeft,
  Plus,
  Kanban,
  List,
  Search,
  Users,
  Calendar,
  AlertCircle,
  FolderKanban,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { projectsApi } from '@/features/projects/api/projects.api'
import { tasksApi, type Task, type TaskStatus, type TaskPriority } from '@/features/tasks/api/tasks.api'
import { KanbanBoard } from '@/features/tasks/components/KanbanBoard'
import { TaskFormModal, type TaskSubmitData } from '@/features/tasks/components/TaskFormModal'
import { TaskDetailModal } from '@/features/tasks/components/TaskDetailModal'
import { ProjectMembersModal } from '@/features/projects/components/ProjectMembersModal'
import { toast } from 'sonner'
import { formatDate, getApiErrorMessage } from '@/lib/utils'

export function ProjectDetailsPage() {
  const { projectId } = useParams<{ projectId: string }>()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const id = parseInt(projectId || '0', 10)

  // View state: 'kanban' or 'list'
  const [viewMode, setViewMode] = useState<'kanban' | 'list'>('kanban')

  // Filters
  const [search, setSearch] = useState('')
  const [priorityFilter, setPriorityFilter] = useState<TaskPriority | undefined>(undefined)
  const [overdueOnly, setOverdueOnly] = useState(false)

  // Modals
  const [taskFormOpen, setTaskFormOpen] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [detailModalOpen, setDetailModalOpen] = useState(false)
  const [selectedTask, setSelectedTask] = useState<Task | null>(null)
  const [membersModalOpen, setMembersModalOpen] = useState(false)

  // Fetch Project Info
  const { data: project, isLoading: isProjectLoading } = useQuery({
    queryKey: ['projects', id],
    queryFn: () => projectsApi.getProjectById(id),
    enabled: !!id,
  })

  // Fetch Tasks
  const { data: tasksData, isLoading: isTasksLoading } = useQuery({
    queryKey: ['tasks', { projectId: id, search, priority: priorityFilter, overdue: overdueOnly }],
    queryFn: () =>
      tasksApi.getProjectTasks(id, {
        size: 100, // retrieve full board
        search: search ? search : undefined,
        priority: priorityFilter,
        overdue: overdueOnly ? true : undefined,
      }),
    enabled: !!id,
  })

  // Create / Edit Mutation
  const saveTaskMutation = useMutation({
    mutationFn: (data: TaskSubmitData) => {
      if (editingTask) {
        return tasksApi.updateTask(editingTask.id, {
          title: data.title,
          description: data.description,
          priority: data.priority,
          status: data.status || 'TODO',
          dueDate: data.dueDate,
          assigneeId: data.assigneeId || undefined,
        })
      }
      return tasksApi.createTask(id, {
        title: data.title,
        description: data.description,
        priority: data.priority,
        dueDate: data.dueDate,
        assigneeId: data.assigneeId || undefined,
      })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks', { projectId: id }] })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
      toast.success(editingTask ? 'Task updated successfully' : 'Task created successfully')
      setTaskFormOpen(false)
      setEditingTask(null)
    },
    onError: (err: any) => {
      toast.error(getApiErrorMessage(err, 'Operation failed.'))
    },
  })

  const tasks = tasksData?.content || []

  const handleOpenCreate = (initialStatus?: TaskStatus) => {
    setEditingTask(initialStatus ? ({ status: initialStatus } as any) : null)
    setTaskFormOpen(true)
  }

  const handleTaskClick = (task: Task) => {
    setSelectedTask(task)
    setDetailModalOpen(true)
  }

  if (isProjectLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-20 w-full rounded-xl" />
        <Skeleton className="h-96 w-full rounded-xl" />
      </div>
    )
  }

  if (!project) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center">
        <AlertCircle className="h-10 w-10 text-destructive mb-3" />
        <h2 className="text-lg font-bold">Project Not Found</h2>
        <p className="text-sm text-muted-foreground mt-1 mb-4">
          The requested project does not exist or you do not have permission to view it.
        </p>
        <Button onClick={() => navigate('/projects')}>Back to Projects</Button>
      </div>
    )
  }

  const isArchived = project.archived || project.status === 'ARCHIVED'

  return (
    <div className="space-y-5">
      {/* Top Navigation & Project Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate('/projects')}
            className="h-8 w-8 shrink-0 text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>

          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary shrink-0">
              <FolderKanban className="h-4 w-4" />
            </div>
            <div className="overflow-hidden">
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight truncate">{project.name}</h1>
                <Badge
                  variant={isArchived ? 'secondary' : 'success'}
                  className="text-[10px] uppercase font-semibold shrink-0"
                >
                  {isArchived ? 'ARCHIVED' : 'ACTIVE'}
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground truncate">
                {project.description || 'No description provided.'}
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setMembersModalOpen(true)}
            className="gap-1.5 h-8 text-xs"
          >
            <Users className="h-3.5 w-3.5" /> Members
          </Button>

          {!isArchived && (
            <Button
              size="sm"
              onClick={() => handleOpenCreate()}
              className="gap-1.5 h-8 text-xs"
            >
              <Plus className="h-3.5 w-3.5" /> New Task
            </Button>
          )}
        </div>
      </div>

      {/* Toolbar: Filters and View Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Search */}
          <div className="relative w-48 sm:w-60">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <Input
              placeholder="Search tasks..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-8 pl-8 text-xs"
            />
          </div>

          {/* Priority filter */}
          <select
            value={priorityFilter || ''}
            onChange={(e) => setPriorityFilter((e.target.value as TaskPriority) || undefined)}
            className="h-8 rounded-md border border-input bg-background px-2.5 text-xs text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
          >
            <option value="">All Priorities</option>
            <option value="HIGH">High Priority</option>
            <option value="MEDIUM">Medium Priority</option>
            <option value="LOW">Low Priority</option>
          </select>

          {/* Overdue toggle */}
          <button
            onClick={() => setOverdueOnly(!overdueOnly)}
            className={`h-8 px-2.5 rounded-md text-xs font-medium border transition-colors flex items-center gap-1.5 ${
              overdueOnly
                ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/30'
                : 'bg-background text-muted-foreground hover:text-foreground'
            }`}
          >
            <AlertCircle className="h-3 w-3" /> Overdue Only
          </button>
        </div>

        {/* View Toggle (Kanban / List) */}
        <div className="flex items-center bg-muted/60 p-0.5 rounded-lg border text-xs">
          <button
            onClick={() => setViewMode('kanban')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-md font-medium transition-all ${
              viewMode === 'kanban'
                ? 'bg-background text-foreground shadow-xs'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Kanban className="h-3.5 w-3.5" /> Board
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-md font-medium transition-all ${
              viewMode === 'list'
                ? 'bg-background text-foreground shadow-xs'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <List className="h-3.5 w-3.5" /> List
          </button>
        </div>
      </div>

      {/* Main Workspace: Kanban Board or List View */}
      {isTasksLoading ? (
        <div className="grid grid-cols-3 gap-4 h-96">
          <Skeleton className="h-full rounded-xl" />
          <Skeleton className="h-full rounded-xl" />
          <Skeleton className="h-full rounded-xl" />
        </div>
      ) : viewMode === 'kanban' ? (
        <KanbanBoard
          projectId={id}
          tasks={tasks}
          onTaskClick={handleTaskClick}
          onAddTask={!isArchived ? (status) => handleOpenCreate(status) : undefined}
        />
      ) : (
        /* List View */
        <div className="rounded-xl border bg-card overflow-hidden shadow-xs">
          <table className="w-full text-left text-xs" aria-label="Project Tasks List">
            <thead className="bg-muted/40 border-b text-muted-foreground uppercase font-medium">
              <tr>
                <th scope="col" className="px-4 py-3">Title</th>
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
                    onClick={() => handleTaskClick(task)}
                    className="hover:bg-muted/30 transition-colors cursor-pointer"
                  >
                    <td className="px-4 py-3 font-semibold text-foreground">{task.title}</td>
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
                    <td className="px-4 py-3 text-muted-foreground">{task.assigneeName || 'Unassigned'}</td>
                    <td className="px-4 py-3 text-muted-foreground flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      <span>{formatDate(task.dueDate)}</span>
                      {task.overdue && (
                        <span className="text-rose-500 font-bold ml-1 text-[10px]">(Overdue)</span>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="text-center py-8 text-muted-foreground">
                    No tasks match the selected filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Task Create/Edit Modal */}
      <TaskFormModal
        open={taskFormOpen}
        onOpenChange={setTaskFormOpen}
        projectId={id}
        initialData={editingTask}
        onSubmit={async (data) => {
          saveTaskMutation.mutate(data)
        }}
        isSubmitting={saveTaskMutation.isPending}
      />

      {/* Task Detail Modal (with Comments & Audit Activity) */}
      <TaskDetailModal
        open={detailModalOpen}
        onOpenChange={setDetailModalOpen}
        task={selectedTask}
        onEditTask={(task) => {
          setEditingTask(task)
          setTaskFormOpen(true)
        }}
        onTaskDeleted={() => setSelectedTask(null)}
      />

      {/* Project Members Modal */}
      <ProjectMembersModal
        open={membersModalOpen}
        onOpenChange={setMembersModalOpen}
        projectId={id}
        projectName={project.name}
      />
    </div>
  )
}
