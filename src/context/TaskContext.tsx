import React, { createContext, useContext } from 'react'
import type { Task } from '../types/Task'
import { useLocalStorage } from '../hooks/useLocalStorage'

// Context shape
interface TaskContextValue {
  tasks: Task[]
  addTask: (t: Omit<Task, 'id'>) => void
  updateTask: (id: string, patch: Partial<Task>) => void
  deleteTask: (id: string) => void
  toggleTaskStatus: (id: string) => void
  // Gamification
  totalXp: number
  level: number
  earnedCharacters: string[]
  addXp: (amount: number) => void
}

const TaskContext = createContext<TaskContextValue | undefined>(undefined)

// Provider component that exposes task operations via Context API
export const TaskProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [tasks, setTasks] = useLocalStorage<Task[]>('tasks_v1', [])
  const [totalXp, setTotalXp] = useLocalStorage<number>('totalXp_v1', 0)
  const [level, setLevel] = useLocalStorage<number>('level_v1', 1)
  const [earnedCharacters, setEarnedCharacters] = useLocalStorage<string[]>('chars_v1', ['🧙'])

  // Level definitions and character unlocks
  const LEVELS = [
    { min: 0, name: 'Apprentice Quester', char: '🧙' },
    { min: 100, name: 'Brave Adventurer', char: '🗡️' },
    { min: 250, name: 'Skilled Warrior', char: '⚔️' },
    { min: 500, name: 'Elite Champion', char: '🛡️' },
    { min: 900, name: 'Legendary Hero', char: '👑' },
    { min: 1500, name: 'Mythic Overlord', char: '🌟' },
  ]

  function getLevelFromXp(xp: number) {
    for (let i = LEVELS.length - 1; i >= 0; i--) {
      if (xp >= LEVELS[i].min) return i + 1
    }
    return 1
  }

  function checkUnlocks(newXp: number) {
    const lv = getLevelFromXp(newXp)
    const toUnlock = LEVELS.slice(0, lv).map(l => l.char)
    const merged = Array.from(new Set([...earnedCharacters, ...toUnlock]))
    if (merged.length !== earnedCharacters.length) setEarnedCharacters(merged)
    setLevel(lv)
  }

  function addTask(payload: Omit<Task, 'id'>) {
    const t: Task = { id: String(Date.now()), ...payload }
    setTasks([t, ...tasks])
  }

  function updateTask(id: string, patch: Partial<Task>) {
    setTasks(tasks.map(t => (t.id === id ? { ...t, ...patch } : t)))
  }

  function deleteTask(id: string) {
    setTasks(tasks.filter(t => t.id !== id))
  }

  function addXp(amount: number) {
    const newXp = totalXp + amount
    setTotalXp(newXp)
    checkUnlocks(newXp)
  }

  function toggleTaskStatus(id: string) {
    // When marking completed, award XP based on priority
    setTasks(prev => {
      const next = prev.map(t => {
        if (t.id !== id) return t
        const wasPending = t.status === 'Pending'
        const updated = { ...t, status: (wasPending ? 'Completed' : 'Pending') as Task['status'] }
        if (wasPending) {
          // award XP: Low=10, Medium=20, High=50
          const xpMap: Record<Task['priority'], number> = { Low: 10, Medium: 20, High: 50 }
          addXp(xpMap[t.priority])
        }
        return updated
      })
      return next
    })
  }

  return (
    <TaskContext.Provider value={{ tasks, addTask, updateTask, deleteTask, toggleTaskStatus, totalXp, level, earnedCharacters, addXp }}>
      {children}
    </TaskContext.Provider>
  )
}

export function useTasks() {
  const ctx = useContext(TaskContext)
  if (!ctx) throw new Error('useTasks must be used within TaskProvider')
  return ctx
}
