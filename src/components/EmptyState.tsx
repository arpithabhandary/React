import React from 'react'

// Simple EmptyState component shown when no tasks exist
export const EmptyState: React.FC = () => {
  return (
    <div className="card text-center text-slate-400">
      <div className="text-3xl mb-2">🗺️</div>
      <div>No quests yet. Add your first task!</div>
    </div>
  )
}
