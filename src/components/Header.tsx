import React from 'react'

// Header component: simple presentational component
// Demonstrates: Functional components, props (none here), JSX
export const Header: React.FC = () => {
  return (
    <header className="flex items-center justify-between mb-6">
      <div className="flex items-center gap-3">
        <div className="text-3xl text-black">⚔️</div>
        <h1 className="text-2xl font-bold text-black">Last Minute Hero</h1>
      </div>
      {/* subtitle removed as requested */}
    </header>
  )
}
