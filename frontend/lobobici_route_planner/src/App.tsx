import { useState } from 'react'
import { RoutePlannerSection } from './components/RoutePlannerSection'
import type { MapLayer } from './types/route'

// Pantalla principal mobile-first: el mapa ocupa toda la pantalla y los
// controles flotan encima. Por ahora los botones son solo visuales.
export function App() {
  const [activeLayer] = useState<MapLayer>('ambas')

  return <RoutePlannerSection activeLayer={activeLayer} />
}

export default App
