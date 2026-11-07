import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useQuery } from '@tanstack/react-query'
import { Loader2 } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { projectsApi } from '@/features/projects/api/projects.api'
import type { Task, TaskPriority, TaskStatus } from '../api/tasks.api'

const taskFormSchema = z.object({
  title: z.string().min(2, 'Title must be at least 2 characters').max(200),
  description: z.string().optional(),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH']),
  status: z.enum(['TODO', 'IN_PROGRESS', 'DONE']).optional(),
  dueDate: z.string().optional(),
  assigneeId: z.string().optional(),
})

export interface TaskSubmitData {
  title: string
  description?: string
  priority: TaskPriority
  status?: TaskStatus
  dueDate?: string
  assigneeId?: number | null
}

type TaskFormInputs = z.infer<typeof taskFormSchema>

interface TaskFormModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  projectId: number
  initialData?: Task | null
  onSubmit: (data: TaskSubmitData) => Promise<void>
  isSubmitting: boolean
}

export function TaskFormModal({
  open,
  onOpenChange,
  projectId,
  initialData,
  onSubmit,
  isSubmitting,
}: TaskFormModalProps) {
  const isEditing = !!initialData

  const { data: members } = useQuery({
    queryKey: ['project-members', projectId],
    queryFn: () => projectsApi.getMembers(projectId),
    enabled: open && !!projectId,
  })

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<TaskFormInputs>({
    resolver: zodResolver(taskFormSchema),
    defaultValues: {
      title: '',
      description: '',
      priority: 'MEDIUM',
      status: 'TODO',
      dueDate: '',
      assigneeId: '',
    },
  })

  useEffect(() => {
    if (initialData) {
      reset({
        title: initialData.title,
        description: initialData.description || '',
        priority: initialData.priority,
        status: initialData.status,
        dueDate: initialData.dueDate || '',
        assigneeId: initialData.assigneeId ? String(initialData.assigneeId) : '',
      })
    } else {
      reset({
        title: '',
        description: '',
        priority: 'MEDIUM',
        status: 'TODO',
        dueDate: '',
        assigneeId: '',
      })
    }
  }, [initialData, reset, open])

  const handleFormSubmit = async (data: TaskFormInputs) => {
    await onSubmit({
      title: data.title,
      description: data.description || undefined,
      priority: data.priority,
      status: data.status,
      dueDate: data.dueDate || undefined,
      assigneeId: data.assigneeId ? Number(data.assigneeId) : null,
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Edit Task' : 'Create New Task'}</DialogTitle>
          <DialogDescription>
            {isEditing ? 'Update the details and assignment of this task.' : 'Add a new task to your project workspace.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label htmlFor="title">Task Title *</Label>
            <Input
              id="title"
              placeholder="e.g. Implement API Endpoint"
              disabled={isSubmitting}
              aria-invalid={!!errors.title}
              aria-describedby={errors.title ? 'task-title-error' : undefined}
              {...register('title')}
              className={errors.title ? 'border-destructive' : ''}
            />
            {errors.title && (
              <p id="task-title-error" className="text-xs text-destructive">{errors.title.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="description">Description</Label>
            <textarea
              id="description"
              rows={3}
              placeholder="Task details and acceptance criteria..."
              disabled={isSubmitting}
              {...register('description')}
              className="flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="priority">Priority *</Label>
              <select
                id="priority"
                disabled={isSubmitting}
                {...register('priority')}
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              >
                <option value="LOW" className="bg-popover text-popover-foreground">Low</option>
                <option value="MEDIUM" className="bg-popover text-popover-foreground">Medium</option>
                <option value="HIGH" className="bg-popover text-popover-foreground">High</option>
              </select>
            </div>

            {isEditing && (
              <div className="space-y-1.5">
                <Label htmlFor="status">Status *</Label>
                <select
                  id="status"
                  disabled={isSubmitting}
                  {...register('status')}
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                >
                  <option value="TODO" className="bg-popover text-popover-foreground">To Do</option>
                  <option value="IN_PROGRESS" className="bg-popover text-popover-foreground">In Progress</option>
                  <option value="DONE" className="bg-popover text-popover-foreground">Done</option>
                </select>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="dueDate">Due Date</Label>
              <Input
                id="dueDate"
                type="date"
                disabled={isSubmitting}
                {...register('dueDate')}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="assigneeId">Assignee</Label>
              <select
                id="assigneeId"
                disabled={isSubmitting}
                {...register('assigneeId')}
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              >
                <option value="" className="bg-popover text-popover-foreground">Unassigned</option>
                {members?.map((m) => {
                  const memberUserId = m.user?.id || m.userId
                  const memberName = m.user?.name || m.userName || 'Member'
                  const memberRole = m.user?.role || m.userRole || 'USER'
                  return (
                    <option key={m.id} value={String(memberUserId)} className="bg-popover text-popover-foreground">
                      {memberName} ({memberRole})
                    </option>
                  )
                })}
              </select>
            </div>
          </div>

          <DialogFooter className="pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isEditing ? 'Save Changes' : 'Create Task'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
