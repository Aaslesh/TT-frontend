import { useState } from 'react'
import {
  DndContext,
  DragOverlay,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core'
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { KanbanColumn } from './KanbanColumn'
import { TaskCard } from './TaskCard'
import { tasksApi, type Task, type TaskStatus } from '../api/tasks.api'
import { getApiErrorMessage } from '@/lib/utils'
import { toast } from 'sonner'

interface KanbanBoardProps {
  projectId: number
  tasks: Task[]
  onTaskClick?: (task: Task) => void
  onAddTask?: (status: TaskStatus) => void
}

export function KanbanBoard({
  projectId,
  tasks,
  onTaskClick,
  onAddTask,
}: KanbanBoardProps) {
  const queryClient = useQueryClient()
  const [activeTask, setActiveTask] = useState<Task | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  const updateStatusMutation = useMutation({
    mutationFn: ({ taskId, status }: { taskId: number; status: TaskStatus }) =>
      tasksApi.updateTaskStatus(taskId, status),
    onMutate: async ({ taskId, status }) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: ['tasks', { projectId }] })

      // Snapshot previous value
      const previousTasks = queryClient.getQueryData(['tasks', { projectId }])

      // Optimistically update cache
      queryClient.setQueryData(['tasks', { projectId }], (old: any) => {
        if (!old?.content) return old
        return {
          ...old,
          content: old.content.map((t: Task) =>
            t.id === taskId ? { ...t, status } : t
          ),
        }
      })

      return { previousTasks }
    },
    onError: (err: any, _vars, context) => {
      // Rollback on failure
      if (context?.previousTasks) {
        queryClient.setQueryData(['tasks', { projectId }], context.previousTasks)
      }
      toast.error(getApiErrorMessage(err, 'Failed to update task status.'))
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks', { projectId }] })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })

  const handleDragStart = (event: DragStartEvent) => {
    const task = tasks.find((t) => t.id === event.active.id)
    if (task) {
      setActiveTask(task)
    }
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    setActiveTask(null)

    if (!over) return

    const taskId = active.id as number
    const draggedTask = tasks.find((t) => t.id === taskId)
    if (!draggedTask) return

    // Target might be column (id: 'TODO'|'IN_PROGRESS'|'DONE') or another task in that column
    let newStatus: TaskStatus | null = null

    if (['TODO', 'IN_PROGRESS', 'DONE'].includes(over.id as string)) {
      newStatus = over.id as TaskStatus
    } else {
      const overTask = tasks.find((t) => t.id === over.id)
      if (overTask) {
        newStatus = overTask.status
      }
    }

    if (newStatus && newStatus !== draggedTask.status) {
      updateStatusMutation.mutate({ taskId, status: newStatus })
    }
  }

  const todoTasks = tasks.filter((t) => t.status === 'TODO')
  const inProgressTasks = tasks.filter((t) => t.status === 'IN_PROGRESS')
  const doneTasks = tasks.filter((t) => t.status === 'DONE')

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="flex gap-4 overflow-x-auto pb-4 h-[calc(100vh-250px)] min-h-[500px]">
        <KanbanColumn
          id="TODO"
          title="To Do"
          tasks={todoTasks}
          onTaskClick={onTaskClick}
          onAddTask={onAddTask}
        />
        <KanbanColumn
          id="IN_PROGRESS"
          title="In Progress"
          tasks={inProgressTasks}
          onTaskClick={onTaskClick}
          onAddTask={onAddTask}
        />
        <KanbanColumn
          id="DONE"
          title="Done"
          tasks={doneTasks}
          onTaskClick={onTaskClick}
          onAddTask={onAddTask}
        />
      </div>

      <DragOverlay>
        {activeTask ? (
          <div className="rotate-2 scale-105 shadow-xl">
            <TaskCard task={activeTask} />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  )
}

