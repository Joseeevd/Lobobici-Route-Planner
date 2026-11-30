import { useState } from 'react'
import { Layers, Route, Search, Settings } from 'lucide-react'
import { CASETAS } from '../data/casetas'
import type { MapLayer } from '../types/route'
import MapaLeaflet from './LeafletMap'
import { LayersModal } from './LayersModal'
import { SettingsModal } from './SettingsModal'

interface RoutePlannerSectionProps {
  activeLayer: MapLayer
  peatonalActiva: boolean
  ciclovaActiva: boolean
  onTogglePeatonal: () => void
  onToggleCiclovia: () => void
  casetasCerradas: string[]
  onToggleCaseta: (id: string) => void
}

// Pantalla principal (mobile-first), basada en referencia.jpeg y Google Maps:
//  - Móvil: tarjeta arriba (título + origen + destino), mapa a pantalla
//    completa, botones circulares a la derecha y "Calcular ruta" abajo.
//  - Escritorio (md+): la tarjeta queda a la izquierda y el botón
//    "Calcular ruta" va justo debajo de ella, como el panel de Maps.
// Nada de esto tiene funcionalidad todavía: son solo elementos visuales.
export function RoutePlannerSection({
  activeLayer,
  peatonalActiva,
  ciclovaActiva,
  onTogglePeatonal,
  onToggleCiclovia,
  casetasCerradas,
  onToggleCaseta,
}: RoutePlannerSectionProps) {
  const [capasAbierto, setCapasAbierto] = useState(false)
  const [configAbierto, setConfigAbierto] = useState(false)

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-slate-100">
      {/* Mapa al centro, ocupa todo el fondo */}
      <div className="absolute inset-0 z-0">
        <MapaLeaflet
          activeLayer={activeLayer}
          casetasCerradas={casetasCerradas}
        />
      </div>

      {/* Columna izquierda (escritorio) / superior (móvil) */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-[1000] flex flex-col gap-3 px-3 pt-[max(0.75rem,env(safe-area-inset-top))] md:inset-x-auto md:left-4 md:top-4 md:w-[28rem] md:px-0 md:pt-0">
        {/* Tarjeta unificada: título + dos barras de búsqueda */}
        <section
          aria-label="Planeador de ruta"
          className="pointer-events-auto rounded-2xl bg-white p-3 shadow-lg ring-1 ring-black/5"
        >
          <h1 className="px-1 pb-2 font-titulo text-sm font-extrabold tracking-wide text-buap-marino">
            Lobobici Route Planner
          </h1>
          <div className="flex flex-col gap-2">
            <SearchBar
              placeholder="Busca un punto de origen"
              label="Punto de origen"
              iconClassName="text-buap-marino/70"
            />
            <SearchBar
              placeholder="Busca un punto de destino"
              label="Punto de destino"
              iconClassName="text-buap-azul"
            />
          </div>
        </section>

        {/* Botón grande: abajo en móvil, debajo de la tarjeta en escritorio */}
        <div className="pointer-events-none max-md:fixed max-md:inset-x-0 max-md:bottom-0 max-md:flex max-md:justify-center max-md:px-4 max-md:pb-[max(1rem,env(safe-area-inset-bottom))]">
          <button
            type="button"
            className="pointer-events-auto flex w-full max-w-md cursor-pointer items-center justify-center gap-2 rounded-full bg-buap-azul px-6 py-4 font-titulo text-base font-extrabold tracking-wide text-buap-marino shadow-xl transition active:scale-[0.98]"
          >
            <Route className="h-5 w-5" />
            Calcular ruta
          </button>
        </div>
      </div>

      {/* Botones circulares a la derecha */}
      <div className="pointer-events-none absolute right-3 top-[11.5rem] z-[1000] flex flex-col gap-3 md:right-4 md:top-4">
        <CircleButton label="Capas" onClick={() => setCapasAbierto(true)}>
          <Layers className="h-6 w-6" />
        </CircleButton>
        <CircleButton
          label="Configuración"
          onClick={() => setConfigAbierto(true)}
        >
          <Settings className="h-6 w-6" />
        </CircleButton>
      </div>

      {capasAbierto && (
        <LayersModal
          peatonalActiva={peatonalActiva}
          ciclovaActiva={ciclovaActiva}
          onTogglePeatonal={onTogglePeatonal}
          onToggleCiclovia={onToggleCiclovia}
          onClose={() => setCapasAbierto(false)}
        />
      )}

      {configAbierto && (
        <SettingsModal
          casetas={CASETAS}
          casetasCerradas={casetasCerradas}
          onToggleCaseta={onToggleCaseta}
          onClose={() => setConfigAbierto(false)}
        />
      )}
    </div>
  )
}

interface SearchBarProps {
  placeholder: string
  label: string
  iconClassName: string
}

function SearchBar({ placeholder, label, iconClassName }: SearchBarProps) {
  return (
    <label className="flex items-center gap-3 rounded-full bg-slate-100 px-4 py-2.5 ring-1 ring-black/5 focus-within:ring-2 focus-within:ring-buap-azul">
      <Search className={`h-5 w-5 shrink-0 ${iconClassName}`} />
      <span className="sr-only">{label}</span>
      <input
        type="text"
        placeholder={placeholder}
        className="min-w-0 flex-1 bg-transparent text-base text-buap-marino placeholder:text-buap-marino/50 focus:outline-none"
      />
    </label>
  )
}

function CircleButton({
  label,
  onClick,
  children,
}: {
  label: string
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="pointer-events-auto flex h-12 w-12 cursor-pointer items-center justify-center rounded-full bg-white text-buap-marino shadow-lg ring-1 ring-black/5 transition active:scale-95"
    >
      {children}
    </button>
  )
}
