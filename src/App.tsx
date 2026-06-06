import React, { useState } from 'react'
import { TaskProvider } from './context/TaskContext'
import { Header } from './components/Header'
import { TaskForm } from './components/TaskForm'
import GamePanel from './components/GamePanel'
import { TaskList } from './components/TaskList'
import { FilterSection } from './components/FilterSection'
import type { Task } from './types/Task'

// Root App component wiring provider and layout
const AppInner: React.FC = () => {
  const [filter, setFilter] = useState<'All' | 'Pending' | 'Completed'>('All')
  const [editing, setEditing] = useState<Task | undefined>()

  return (
    <div className="min-h-screen bg-transparent text-white p-6">
      <div className="max-w-4xl mx-auto">
        <Header />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-1">
            <GamePanel />
            <TaskForm editTask={editing} onClose={() => setEditing(undefined)} />
            <div className="mt-4">
              <FilterSection filter={filter} setFilter={setFilter} />
            </div>
          </div>

          <div className="md:col-span-2">
            <TaskList filter={filter} onEdit={t => setEditing(t)} />
          </div>
        </div>
      </div>
    </div>
  )
}

export const App: React.FC = () => (
  // Wrap AppInner with TaskProvider so all components can use context
  <TaskProvider>
    <AppInner />
  </TaskProvider>
)

export default App
