import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/actors')({ component: Actors })

function Actors() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
      <h1 className="text-6xl font-bold text-white">Actors</h1>
    </div>
  )
}
