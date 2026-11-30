import { useState } from 'react'
import PanelLateral from './components/PanelLateral'
import { RoutePlannerSection } from './components/RoutePlannerSection'
import type { MapLayer } from './types/route'

// Pantalla principal mobile-first: el mapa ocupa toda la pantalla y los
// controles flotan encima.
export function App() {
  // Capas: ambas pueden estar activas al mismo tiempo
  const [peatonalActiva, setPeatonalActiva] = useState(true)
  const [ciclovaActiva, setCiclovaActiva] = useState(true)
  // Casetas inactivas (por id). Por defecto todas están activas.
  const [casetasCerradas, setCasetasCerradas] = useState<string[]>([])

  const activeLayer: MapLayer =
    peatonalActiva && ciclovaActiva
      ? 'ambas'
      : peatonalActiva
        ? 'peatonal'
        : ciclovaActiva
          ? 'ciclovia'
          : 'ninguna'

  const toggleCaseta = (id: string) =>
    setCasetasCerradas((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id],
    )

  return (
    <div className="flex h-dvh w-full overflow-hidden">
      <div className="min-w-0 flex-1">
        <RoutePlannerSection
          activeLayer={activeLayer}
          peatonalActiva={peatonalActiva}
          ciclovaActiva={ciclovaActiva}
          onTogglePeatonal={() => setPeatonalActiva((v) => !v)}
          onToggleCiclovia={() => setCiclovaActiva((v) => !v)}
          casetasCerradas={casetasCerradas}
          onToggleCaseta={toggleCaseta}
        />
      </div>
      <PanelLateral />
    </div>
  )
}

export default App
