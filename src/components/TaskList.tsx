import React from 'react'
import { TaskCard } from './TaskCard'
import { EmptyState } from './EmptyState'
import { useTasks } from '../context/TaskContext'
import type { Task } from '../types/Task'

// TaskList renders a list of tasks and supports edit callback
export const TaskList: React.FC<{ filter: 'All' | 'Pending' | 'Completed' ; onEdit: (t: Task) => void }> = ({ filter, onEdit }) => {
  const { tasks } = useTasks()

  const filtered = tasks.filter(t => {
    if (filter === 'All') return true
    return filter === 'Pending' ? t.status === 'Pending' : t.status === 'Completed'
  })

  if (filtered.length === 0) return <EmptyState />

  return (
    <div className="space-y-3">
      {filtered.map(t => (
        <TaskCard key={t.id} task={t} onEdit={onEdit} />
      ))}
    </div>
  )
}
