import React from 'react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Calendar, AlertCircle } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import type { Task } from '../api/tasks.api'
import { formatDate } from '@/lib/utils'

interface TaskCardProps {
  task: Task
  onClick?: () => void
  isDragging?: boolean
}

export function TaskCard({ task, onClick }: TaskCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: task.id,
    data: { task },
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.3 : 1,
  }

  const priorityVariants: Record<string, 'destructive' | 'warning' | 'secondary'> = {
    HIGH: 'destructive',
    MEDIUM: 'warning',
    LOW: 'secondary',
  }

  const assigneeName = task.assignee?.name || task.assigneeName

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      <Card
        role="button"
        tabIndex={0}
        onClick={onClick}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onClick?.()
          }
        }}
        className="group relative cursor-grab active:cursor-grabbing border-border/80 hover:border-border hover:shadow-xs transition-all bg-card/90 select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <CardContent className="p-3.5 space-y-2.5">
          {/* Priority & Overdue Indicators */}
          <div className="flex items-center justify-between gap-1.5">
            <Badge
              variant={priorityVariants[task.priority] || 'secondary'}
              className="text-[10px] uppercase font-semibold px-1.5 py-0"
            >
              {task.priority}
            </Badge>

            {task.overdue && (
              <Badge variant="destructive" className="gap-1 text-[10px] font-semibold px-1.5 py-0">
                <AlertCircle className="h-3 w-3" /> Overdue
              </Badge>
            )}
          </div>

          {/* Title */}
          <h4 className="text-sm font-semibold text-foreground leading-snug group-hover:text-primary transition-colors line-clamp-2">
            {task.title}
          </h4>

          {/* Description snippet */}
          {task.description && (
            <p className="text-xs text-muted-foreground line-clamp-2">
              {task.description}
            </p>
          )}

          {/* Footer: Due date & Assignee */}
          <div className="flex items-center justify-between pt-1 border-t border-border/60 text-[11px] text-muted-foreground">
            <div className="flex items-center gap-1">
              <Calendar className="h-3 w-3" />
              <span>{formatDate(task.dueDate)}</span>
            </div>

            <div className="flex items-center gap-1.5">
              {assigneeName ? (
                <div
                  className="flex h-5 w-5 items-center justify-center rounded-full bg-primary/10 text-primary font-bold text-[10px]"
                  aria-label={`Assigned to ${assigneeName}`}
                  title={`Assigned to ${assigneeName}`}
                >
                  {assigneeName.charAt(0).toUpperCase()}
                </div>
              ) : (
                <span className="italic text-[10px] text-muted-foreground/80">Unassigned</span>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
