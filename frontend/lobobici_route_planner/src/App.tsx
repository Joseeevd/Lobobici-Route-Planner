import { useState } from 'react'
import { RoutePlannerSection } from './components/RoutePlannerSection'
import { useRutaStore } from './store/useRutaStore'
import type { MapLayer } from './types/route'

// Pantalla principal mobile-first: el mapa ocupa toda la pantalla y los
// controles flotan encima.
export function App() {
  // Capas: ambas pueden estar activas al mismo tiempo
  const [peatonalActiva, setPeatonalActiva] = useState(true)
  const [ciclovaActiva, setCiclovaActiva] = useState(true)
  // Casetas inactivas (por id) sincronizadas con el store global
  const casetasCerradas = useRutaStore((state) => state.casetasCerradas)
  const toggleCaseta = useRutaStore((state) => state.toggleCaseta)

  const activeLayer: MapLayer =
    peatonalActiva && ciclovaActiva
      ? 'ambas'
      : peatonalActiva
        ? 'peatonal'
        : ciclovaActiva
          ? 'ciclovia'
          : 'ninguna'

  return (
    <div className="h-dvh w-full overflow-hidden">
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
  )
}

export default App
