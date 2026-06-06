import React from 'react'

// FilterSection provides filter buttons
// Demonstrates: prop callbacks and simple state lifting
export const FilterSection: React.FC<{ filter: string; setFilter: (f: 'All' | 'Pending' | 'Completed') => void }> = ({ filter, setFilter }) => {
  return (
    <div className="flex gap-2">
      <button onClick={() => setFilter('All')} className={`px-3 py-1 rounded ${filter === 'All' ? 'bg-indigo-600 text-white' : 'bg-slate-700 text-slate-200'}`}>All</button>
      <button onClick={() => setFilter('Pending')} className={`px-3 py-1 rounded ${filter === 'Pending' ? 'bg-indigo-600 text-white' : 'bg-slate-700 text-slate-200'}`}>Pending</button>
      <button onClick={() => setFilter('Completed')} className={`px-3 py-1 rounded ${filter === 'Completed' ? 'bg-indigo-600 text-white' : 'bg-slate-700 text-slate-200'}`}>Completed</button>
    </div>
  )
}
