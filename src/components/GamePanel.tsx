import React from 'react'
import { useTasks } from '../context/TaskContext'

// GamePanel shows XP, Level, and unlocked characters
export const GamePanel: React.FC = () => {
  const { totalXp, level, earnedCharacters } = useTasks()

  // derive next level threshold for a simple progress bar
  const LEVELS = [0, 100, 250, 500, 900, 1500]
  const curMin = LEVELS[Math.max(0, level - 1)] ?? 0
  const nextMin = LEVELS[Math.min(LEVELS.length - 1, level)] ?? LEVELS[LEVELS.length - 1]
  const inLevel = totalXp - curMin
  const toNext = Math.max(1, nextMin - curMin)
  const pct = Math.round((inLevel / toNext) * 100)

  return (
    <div className="card mb-4">
      <div className="flex items-center gap-3">
        <div className="text-4xl">{earnedCharacters[earnedCharacters.length - 1] ?? '🧙'}</div>
        <div className="flex-1">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-slate-400">Level</div>
              <div className="text-xl font-bold">{level}</div>
            </div>
            <div className="text-sm text-slate-400">XP: {totalXp}</div>
          </div>

          <div className="w-full bg-slate-700 h-3 rounded mt-3 overflow-hidden">
            <div className="bg-amber-400 h-3" style={{ width: `${pct}%` }} />
          </div>
        </div>
      </div>

      <div className="mt-4">
        <div className="text-sm text-slate-400 mb-2">Unlocked Characters</div>
        <div className="flex gap-2 flex-wrap">
          {earnedCharacters.map((c, i) => (
            <div key={i} className="p-2 bg-slate-800 rounded text-xl">{c}</div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default GamePanel
