import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { Plus } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { TaskCard } from './TaskCard'
import type { Task, TaskStatus } from '../api/tasks.api'

interface KanbanColumnProps {
  id: TaskStatus
  title: string
  tasks: Task[]
  onTaskClick?: (task: Task) => void
  onAddTask?: (status: TaskStatus) => void
}

export function KanbanColumn({
  id,
  title,
  tasks,
  onTaskClick,
  onAddTask,
}: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({
    id,
    data: { status: id },
  })

  const taskIds = tasks.map((t) => t.id)

  const columnColors: Record<TaskStatus, { dot: string; bg: string }> = {
    TODO: { dot: 'bg-slate-500', bg: 'bg-slate-500/5' },
    IN_PROGRESS: { dot: 'bg-amber-500', bg: 'bg-amber-500/5' },
    DONE: { dot: 'bg-emerald-500', bg: 'bg-emerald-500/5' },
  }

  const { dot } = columnColors[id]

  return (
    <div
      ref={setNodeRef}
      className={`flex flex-col flex-1 min-w-[280px] max-w-sm rounded-xl border border-border/80 bg-muted/30 p-3 transition-colors ${
        isOver ? 'ring-2 ring-primary/40 bg-muted/60' : ''
      }`}
    >
      {/* Column Header */}
      <div className="flex items-center justify-between pb-3 px-1">
        <div className="flex items-center gap-2">
          <span className={`h-2.5 w-2.5 rounded-full ${dot}`} />
          <h3 className="text-xs font-bold uppercase tracking-wider text-foreground">
            {title}
          </h3>
          <Badge variant="secondary" className="h-5 px-1.5 text-[10px] font-semibold">
            {tasks.length}
          </Badge>
        </div>

        {onAddTask && (
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6 text-muted-foreground hover:text-foreground"
            onClick={() => onAddTask(id)}
            title={`Add task to ${title}`}
          >
            <Plus className="h-3.5 w-3.5" />
          </Button>
        )}
      </div>

      {/* Task Cards Container */}
      <div className="flex-1 space-y-2.5 overflow-y-auto min-h-[150px]">
        <SortableContext items={taskIds} strategy={verticalListSortingStrategy}>
          {tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onClick={() => onTaskClick?.(task)}
            />
          ))}
        </SortableContext>

        {tasks.length === 0 && (
          <div className="flex h-32 items-center justify-center rounded-lg border border-dashed border-border/60 text-xs text-muted-foreground/60 select-none">
            Drop task here
          </div>
        )}
      </div>
    </div>
  )
}

