import React, { useState, useEffect } from 'react'
import type { Task } from '../types/Task'
import { useTasks } from '../context/TaskContext'

// TaskForm supports creating new tasks and editing existing ones.
// Demonstrates: useState, form handling, prop passing, validation
export const TaskForm: React.FC<{ editTask?: Task; onClose?: () => void }> = ({ editTask, onClose }) => {
  const { addTask, updateTask } = useTasks()

  const [name, setName] = useState(editTask?.name ?? '')
  const [description, setDescription] = useState(editTask?.description ?? '')
  const [priority, setPriority] = useState<Task['priority']>(editTask?.priority ?? 'Medium')
  const [error, setError] = useState('')

  useEffect(() => {
    if (editTask) {
      setName(editTask.name)
      setDescription(editTask.description)
      setPriority(editTask.priority)
    }
  }, [editTask])

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) {
      setError('Please provide a task name')
      return
    }
    setError('')

    const payload = { name: name.trim(), description: description.trim(), priority, status: 'Pending' as Task['status'] }

    if (editTask) {
      updateTask(editTask.id, { ...payload })
      onClose?.()
    } else {
      addTask(payload)
      setName('')
      setDescription('')
      setPriority('Medium')
    }
  }

  return (
    <form className="card space-y-3" onSubmit={handleSubmit}>
      <div>
        <label className="block text-sm font-medium mb-1">Task Name</label>
        <input
          value={name}
          onChange={e => setName(e.target.value)}
          className="w-full p-2 rounded bg-slate-900 border border-slate-700"
          placeholder="e.g. Finish React assignment"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Description</label>
        <textarea value={description} onChange={e => setDescription(e.target.value)} className="w-full p-2 rounded bg-slate-900 border border-slate-700" rows={3} />
      </div>

      <div className="flex gap-3 items-center">
        <div>
          <label className="block text-sm font-medium mb-1">Priority</label>
          <select value={priority} onChange={e => setPriority(e.target.value as Task['priority'])} className="p-2 rounded bg-slate-900 border border-slate-700">
            <option>Low</option>
            <option>Medium</option>
            <option>High</option>
          </select>
        </div>

        <div className="ml-auto">
          <button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded">
            {editTask ? 'Save' : 'Add Task'}
          </button>
        </div>
      </div>

      {error && <div className="text-sm text-red-400">{error}</div>}
    </form>
  )
}
