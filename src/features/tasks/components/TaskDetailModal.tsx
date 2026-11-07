import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  Calendar,
  Trash2,
  Edit,
  Send,
  MessageSquare,
  History,
  Loader2,
} from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { commentsApi } from '@/features/comments/api/comments.api'
import { activityApi } from '@/features/activity/api/activity.api'
import { tasksApi, type Task, type TaskStatus } from '../api/tasks.api'
import { useAuthStore } from '@/stores/authStore'
import { toast } from 'sonner'
import { formatDate, formatDateTime, getApiErrorMessage } from '@/lib/utils'

interface TaskDetailModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  task: Task | null
  onEditTask: (task: Task) => void
  onTaskDeleted?: () => void
}

export function TaskDetailModal({
  open,
  onOpenChange,
  task,
  onEditTask,
  onTaskDeleted,
}: TaskDetailModalProps) {
  const queryClient = useQueryClient()
  const { user } = useAuthStore()
  const isAdmin = user?.role === 'ADMIN'

  const [newComment, setNewComment] = useState('')
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false)
  const [commentToDelete, setCommentToDelete] = useState<number | null>(null)

  const taskId = task?.id

  // Fetch Comments
  const { data: comments, isLoading: isCommentsLoading } = useQuery({
    queryKey: ['comments', taskId],
    queryFn: () => commentsApi.getComments(taskId!),
    enabled: open && !!taskId,
  })

  // Fetch Activity History
  const { data: activities, isLoading: isActivityLoading } = useQuery({
    queryKey: ['activity', taskId],
    queryFn: () => activityApi.getTaskActivities(taskId!),
    enabled: open && !!taskId,
  })

  // Delete Task Mutation
  const deleteTaskMutation = useMutation({
    mutationFn: () => tasksApi.deleteTask(taskId!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] })
      queryClient.invalidateQueries({ queryKey: ['tasks-list'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
      toast.success('Task deleted successfully')
      setDeleteConfirmOpen(false)
      onOpenChange(false)
      onTaskDeleted?.()
    },
    onError: (err: any) => {
      toast.error(getApiErrorMessage(err, 'Failed to delete task.'))
    },
  })

  // Add Comment Mutation
  const addCommentMutation = useMutation({
    mutationFn: (content: string) => commentsApi.createComment(taskId!, content),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments', taskId] })
      queryClient.invalidateQueries({ queryKey: ['activity', taskId] })
      setNewComment('')
      toast.success('Comment posted')
    },
    onError: (err: any) => {
      toast.error(getApiErrorMessage(err, 'Failed to post comment.'))
    },
  })

  // Delete Comment Mutation
  const deleteCommentMutation = useMutation({
    mutationFn: (commentId: number) => commentsApi.deleteComment(commentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments', taskId] })
      setCommentToDelete(null)
      toast.success('Comment deleted')
    },
    onError: (err: any) => {
      toast.error(getApiErrorMessage(err, 'Cannot delete comment.'))
    },
  })

  // Update Status Quick Mutation
  const updateStatusMutation = useMutation({
    mutationFn: (status: TaskStatus) => tasksApi.updateTaskStatus(taskId!, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] })
      queryClient.invalidateQueries({ queryKey: ['tasks-list'] })
      queryClient.invalidateQueries({ queryKey: ['activity', taskId] })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
      toast.success('Status updated')
    },
    onError: (err: any) => {
      toast.error(getApiErrorMessage(err, 'Failed to update status.'))
    },
  })

  if (!task) return null

  const canDelete = isAdmin || (task.createdBy?.id || task.createdById) === user?.id
  const projectName = task.projectTitle || task.projectName || 'Project'
  const assigneeName = task.assignee?.name || task.assigneeName || 'Unassigned'

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newComment.trim()) return
    addCommentMutation.mutate(newComment.trim())
  }

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-2xl max-h-[85vh] flex flex-col p-6 overflow-hidden">
          <DialogHeader className="pb-3 border-b">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                  {projectName} • Task #{task.id}
                </span>
                <DialogTitle className="text-xl font-bold leading-tight">
                  {task.title}
                </DialogTitle>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    onOpenChange(false)
                    onEditTask(task)
                  }}
                  className="h-8 gap-1 text-xs"
                >
                  <Edit className="h-3.5 w-3.5" /> Edit
                </Button>

                {canDelete && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-muted-foreground hover:text-destructive"
                    onClick={() => setDeleteConfirmOpen(true)}
                    disabled={deleteTaskMutation.isPending}
                    aria-label="Delete Task"
                    title="Delete Task"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>
          </DialogHeader>

          {/* Task Properties Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 py-3 border-b text-xs">
            <div>
              <span className="text-muted-foreground block text-[10px] uppercase font-medium">Status</span>
              <select
                aria-label="Update task status"
                value={task.status}
                onChange={(e) => updateStatusMutation.mutate(e.target.value as TaskStatus)}
                className="mt-1 font-semibold bg-transparent border-0 p-0 text-xs focus:ring-0 cursor-pointer text-foreground"
              >
                <option value="TODO">To Do</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="DONE">Done</option>
              </select>
            </div>

            <div>
              <span className="text-muted-foreground block text-[10px] uppercase font-medium">Priority</span>
              <Badge
                variant={task.priority === 'HIGH' ? 'destructive' : task.priority === 'MEDIUM' ? 'warning' : 'secondary'}
                className="mt-1 text-[10px]"
              >
                {task.priority}
              </Badge>
            </div>

            <div>
              <span className="text-muted-foreground block text-[10px] uppercase font-medium">Due Date</span>
              <div className="mt-1 flex items-center gap-1 font-medium">
                <Calendar className="h-3 w-3 text-muted-foreground" />
                <span>{formatDate(task.dueDate)}</span>
                {task.overdue && (
                  <span className="text-rose-500 font-bold ml-1 text-[10px]">Overdue</span>
                )}
              </div>
            </div>

            <div>
              <span className="text-muted-foreground block text-[10px] uppercase font-medium">Assignee</span>
              <span className="mt-1 font-medium block truncate">
                {assigneeName}
              </span>
            </div>
          </div>

          {/* Description Section */}
          {task.description && (
            <div className="py-3 border-b text-xs">
              <h5 className="font-semibold text-muted-foreground text-[10px] uppercase mb-1">Description</h5>
              <p className="whitespace-pre-line text-foreground/90">{task.description}</p>
            </div>
          )}

          {/* Tabs: Comments & Audit Activity */}
          <Tabs defaultValue="comments" className="flex-1 flex flex-col overflow-hidden pt-2">
            <TabsList className="grid w-full grid-cols-2 h-8">
              <TabsTrigger value="comments" className="gap-1.5 text-xs">
                <MessageSquare className="h-3.5 w-3.5" /> Comments ({comments?.length || 0})
              </TabsTrigger>
              <TabsTrigger value="activity" className="gap-1.5 text-xs">
                <History className="h-3.5 w-3.5" /> Activity Log
              </TabsTrigger>
            </TabsList>

            {/* Comments Tab */}
            <TabsContent value="comments" className="flex-1 flex flex-col overflow-hidden mt-3 space-y-3">
              <div className="flex-1 overflow-y-auto space-y-2.5 pr-1 max-h-48">
                {isCommentsLoading ? (
                  <div className="flex justify-center p-4">
                    <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                  </div>
                ) : comments && comments.length > 0 ? (
                  comments.map((comment) => {
                    const canDeleteComment = isAdmin || comment.userId === user?.id

                    return (
                      <div key={comment.id} className="rounded-lg border p-2.5 text-xs space-y-1 bg-muted/20">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-foreground">{comment.userName}</span>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] text-muted-foreground">
                              {formatDateTime(comment.createdAt)}
                            </span>
                            {canDeleteComment && (
                              <button
                                onClick={() => setCommentToDelete(comment.id)}
                                className="text-muted-foreground hover:text-destructive"
                                aria-label="Delete Comment"
                                title="Delete Comment"
                              >
                                <Trash2 className="h-3 w-3" />
                              </button>
                            )}
                          </div>
                        </div>
                        <p className="text-foreground/90">{comment.content}</p>
                      </div>
                    )
                  })
                ) : (
                  <p className="text-center text-xs text-muted-foreground py-6">
                    No comments yet. Start the discussion!
                  </p>
                )}
              </div>

              {/* Comment Form */}
              <form onSubmit={handleCommentSubmit} className="flex gap-2 pt-2 border-t">
                <input
                  type="text"
                  placeholder="Write a comment..."
                  aria-label="Write a comment"
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  disabled={addCommentMutation.isPending}
                  className="flex h-8 w-full rounded-md border border-input bg-transparent px-3 text-xs shadow-xs placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                />
                <Button type="submit" size="sm" className="h-8 px-3 gap-1 shrink-0" disabled={addCommentMutation.isPending}>
                  {addCommentMutation.isPending ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Send className="h-3.5 w-3.5" />
                  )}
                  Post
                </Button>
              </form>
            </TabsContent>

            {/* Activity Log Tab */}
            <TabsContent value="activity" className="flex-1 overflow-y-auto mt-3 pr-1 max-h-56 space-y-2">
              {isActivityLoading ? (
                <div className="flex justify-center p-4">
                  <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                </div>
              ) : activities?.content && activities.content.length > 0 ? (
                activities.content.map((act) => (
                  <div key={act.id} className="flex items-start gap-2.5 text-xs py-1.5 border-b border-border/50">
                    <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary text-[10px] font-bold mt-0.5">
                      {act.userName.charAt(0)}
                    </div>
                    <div className="flex-1 space-y-0.5">
                      <p className="text-foreground">
                        <span className="font-semibold">{act.userName}</span>{' '}
                        <span className="text-muted-foreground">
                          {act.action === 'STATUS_CHANGED'
                            ? `changed status from ${act.oldValue} to ${act.newValue}`
                            : act.action === 'COMMENT_ADDED'
                            ? 'added a comment'
                            : act.action === 'CREATED'
                            ? 'created this task'
                            : act.action === 'UPDATED'
                            ? `updated ${act.fieldName || 'details'}`
                            : act.action}
                        </span>
                      </p>
                      <p className="text-[10px] text-muted-foreground">{formatDateTime(act.createdAt)}</p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-center text-xs text-muted-foreground py-6">No activity history recorded.</p>
              )}
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>

      {/* Task Deletion Confirmation Dialog */}
      <ConfirmDialog
        open={deleteConfirmOpen}
        onOpenChange={setDeleteConfirmOpen}
        title="Delete Task"
        description={`Are you sure you want to delete task "${task.title}"? This action cannot be undone.`}
        confirmText="Delete Task"
        variant="destructive"
        onConfirm={() => deleteTaskMutation.mutate()}
        isPending={deleteTaskMutation.isPending}
      />

      {/* Comment Deletion Confirmation Dialog */}
      <ConfirmDialog
        open={commentToDelete !== null}
        onOpenChange={(isOpen) => {
          if (!isOpen) setCommentToDelete(null)
        }}
        title="Delete Comment"
        description="Are you sure you want to permanently delete this comment?"
        confirmText="Delete"
        variant="destructive"
        onConfirm={() => {
          if (commentToDelete) {
            deleteCommentMutation.mutate(commentToDelete)
          }
        }}
        isPending={deleteCommentMutation.isPending}
      />
    </>
  )
}
