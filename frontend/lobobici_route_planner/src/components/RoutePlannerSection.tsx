import { Layers, MapPin, Route, Search, Settings } from 'lucide-react'
import type { MapLayer } from '../types/route'
import MapaLeaflet from './LeafletMap'

interface RoutePlannerSectionProps {
  activeLayer: MapLayer
}

// Pantalla principal (mobile-first), basada en el boceto referencia.jpeg:
//   [ Origen ]
//   [ Destino ]                     (Capas)
//                                   (Configuración)
//            MAPA (pantalla completa)
//   [        Calcular ruta        ]
// Nada de esto tiene funcionalidad todavía: son solo elementos visuales.
export function RoutePlannerSection({ activeLayer }: RoutePlannerSectionProps) {
  return (
    <div className="relative h-dvh w-full overflow-hidden bg-slate-100">
      {/* Mapa al centro, ocupa todo el fondo */}
      <div className="absolute inset-0 z-0">
        <MapaLeaflet activeLayer={activeLayer} />
      </div>

      {/* Parte superior: dos barras de búsqueda */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-[1000] flex flex-col gap-2 px-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
        <SearchBar
          icon={<Search className="h-5 w-5 text-buap-marino/70" />}
          placeholder="Busca un punto de origen"
          label="Punto de origen"
        />
        <SearchBar
          icon={<MapPin className="h-5 w-5 text-buap-azul" />}
          placeholder="Busca un punto de destino"
          label="Punto de destino"
        />
      </div>

      {/* Botones circulares a la derecha, debajo de las barras */}
      <div className="pointer-events-none absolute right-3 top-[8.25rem] z-[1000] flex flex-col gap-3 pt-[env(safe-area-inset-top)]">
        <CircleButton label="Capas">
          <Layers className="h-6 w-6" />
        </CircleButton>
        <CircleButton label="Configuración">
          <Settings className="h-6 w-6" />
        </CircleButton>
      </div>

      {/* Parte inferior: botón grande */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[1000] px-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <button
          type="button"
          className="pointer-events-auto flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-buap-azul px-6 py-4 font-titulo text-base font-extrabold tracking-wide text-buap-marino shadow-xl transition active:scale-[0.98]"
        >
          <Route className="h-5 w-5" />
          Calcular ruta
        </button>
      </div>
    </div>
  )
}

interface SearchBarProps {
  icon: React.ReactNode
  placeholder: string
  label: string
}

function SearchBar({ icon, placeholder, label }: SearchBarProps) {
  return (
    <label className="pointer-events-auto flex items-center gap-3 rounded-full bg-white px-4 py-3 shadow-lg ring-1 ring-black/5">
      {icon}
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
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col items-center gap-1">
      <button
        type="button"
        aria-label={label}
        className="pointer-events-auto flex h-12 w-12 cursor-pointer items-center justify-center rounded-full bg-white text-buap-marino shadow-lg ring-1 ring-black/5 transition active:scale-95"
      >
        {children}
      </button>
    </div>
  )
}
