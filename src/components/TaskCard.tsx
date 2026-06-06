import React from 'react'
import type { Task } from '../types/Task'
import { useTasks } from '../context/TaskContext'

// TaskCard displays a single task and actions
// Demonstrates: event handlers, updating via context
export const TaskCard: React.FC<{ task: Task; onEdit?: (t: Task) => void }> = ({ task, onEdit }) => {
  const { deleteTask, toggleTaskStatus } = useTasks()

  return (
    <div className={`p-3 rounded border ${task.status === 'Completed' ? 'bg-slate-700' : 'bg-slate-800'} border-slate-700`}> 
      <div className="flex items-start gap-3">
        <div className="flex-1">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold">{task.name}</h3>
            <div className="text-sm text-slate-400">{task.priority}</div>
          </div>
          <p className="text-sm muted mt-1">{task.description}</p>
        </div>

        <div className="flex flex-col gap-2">
          <button onClick={() => toggleTaskStatus(task.id)} className="px-2 py-1 bg-green-600 rounded text-white text-sm hover:opacity-90">
            {task.status === 'Pending' ? 'Complete' : 'Undo'}
          </button>
          <button onClick={() => onEdit?.(task)} className="px-2 py-1 bg-yellow-600 rounded text-white text-sm hover:opacity-90">Edit</button>
          <button onClick={() => deleteTask(task.id)} className="px-2 py-1 bg-red-600 rounded text-white text-sm hover:opacity-90">Delete</button>
        </div>
      </div>
    </div>
  )
}
