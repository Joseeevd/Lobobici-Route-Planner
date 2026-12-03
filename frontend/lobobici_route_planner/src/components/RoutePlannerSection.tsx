import { useState, type KeyboardEvent } from 'react'
import {
  CircleExclamationPoint,
  Clock,
  Info,
  Layers,
  LoaderCircle,
  RotateCcw,
  Route,
  Ruler,
  Search,
  Settings,
  Waypoints,
} from 'lucide-react'
// Las 20 casetas reales del GeoJSON (antes: lista provisional de data/casetas.ts,
// cuyos ids no coincidían con los del backend).
import { CASETAS_MAPA, CICLOVIAS_MAPA, PEATONALES_MAPA } from '../data/mapa'
import { useBusquedaPoi, type PoiSugerencia } from '../hooks/useBusquedaPoi'
import { useCalcularRuta } from '../hooks/useCalcularRuta'
import { useRutaStore, type Coordenadas, type MetricasRuta } from '../store/useRutaStore'
import type { MapLayer } from '../types/route'
import { InfoModal } from './InfoModal'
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
// Funcionalidad (antes solo estaba en PanelLateral):
//  - Las barras consultan el Trie del backend (hook useBusquedaPoi).
//  - "Calcular ruta" pide la ruta a Dijkstra / A* (hook useCalcularRuta).
//  - La tarjeta de resultados muestra distancia, tiempo y nodos explorados.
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
  const [infoAbierto, setInfoAbierto] = useState(false)

  // Petición al backend y su estado (cargando / error).
  const { calcular, limpiar, cargando, error, puedeCalcular } = useCalcularRuta()
  // Resultado de la última ruta calculada, guardado en el store global.
  const metricas = useRutaStore((s) => s.metricas)
  // Algoritmo elegido (A* o Dijkstra); se envía al backend al calcular.
  const algoritmo = useRutaStore((s) => s.algoritmo)
  const setAlgoritmo = useRutaStore((s) => s.setAlgoritmo)
  const vialidadesCerradas = useRutaStore((s) => s.vialidadesCerradas)
  const toggleVialidad = useRutaStore((s) => s.toggleVialidad)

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
              tipo="origen"
              placeholder="Busca un punto de origen"
              label="Punto de origen"
              iconClassName="text-buap-marino/70"
            />
            <SearchBar
              tipo="destino"
              placeholder="Busca un punto de destino"
              label="Punto de destino"
              iconClassName="text-buap-azul"
            />
          </div>
        </section>

        {/* Resultados + botón grande: abajo en móvil, debajo de la tarjeta en escritorio.
            En ambos casos la tarjeta de resultados queda justo ENCIMA del botón. */}
        <div className="pointer-events-none flex flex-col items-center gap-3 max-md:fixed max-md:inset-x-0 max-md:bottom-0 max-md:px-4 max-md:pb-[max(1rem,env(safe-area-inset-bottom))]">
          {/* Solo aparece si hay algo que mostrar: un resultado o un error */}
          {(metricas || error) && (
            <ResultadoRuta metricas={metricas} error={error} onLimpiar={limpiar} />
          )}

          <button
            type="button"
            onClick={calcular}
            // Desactivado si falta origen/destino o si ya hay una petición en curso
            disabled={!puedeCalcular}
            className="pointer-events-auto flex w-full max-w-md cursor-pointer items-center justify-center gap-2 rounded-full bg-buap-azul px-6 py-4 font-titulo text-base font-extrabold tracking-wide text-buap-marino shadow-xl transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 disabled:active:scale-100"
          >
            {cargando ? (
              <>
                <LoaderCircle className="h-5 w-5 animate-spin" />
                Calculando…
              </>
            ) : (
              <>
                <Route className="h-5 w-5" />
                Calcular ruta
              </>
            )}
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
        <CircleButton label="Limpiar" onClick={limpiar}>
          <RotateCcw className="h-6 w-6" />
        </CircleButton>
        <CircleButton label="Información" onClick={() => setInfoAbierto(true)}>
          <Info className="h-6 w-6" />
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
          casetas={CASETAS_MAPA}
          ciclovias={CICLOVIAS_MAPA}
          peatonales={PEATONALES_MAPA}
          casetasCerradas={casetasCerradas}
          vialidadesCerradas={vialidadesCerradas}
          onToggleCaseta={onToggleCaseta}
          onToggleVialidad={toggleVialidad}
          algoritmo={algoritmo}
          onCambiarAlgoritmo={setAlgoritmo}
          onClose={() => setConfigAbierto(false)}
        />
      )}

      {infoAbierto && <InfoModal onClose={() => setInfoAbierto(false)} />}
    </div>
  )
}

interface SearchBarProps {
  tipo: 'origen' | 'destino' // qué coordenada del store llena esta barra
  placeholder: string
  label: string
  iconClassName: string
}

// Texto que se muestra cuando el punto se eligió con un clic en el mapa.
const TEXTO_PUNTO_MAPA = 'Punto seleccionado en el mapa'

// Barra de búsqueda con autocompletado: consulta el Trie del backend.
function SearchBar({ tipo, placeholder, label, iconClassName }: SearchBarProps) {
  // Coordenada guardada en el store para esta barra (origen o destino) y su setter.
  const coords = useRutaStore((s) => (tipo === 'origen' ? s.origen : s.destino))
  const setCoords = useRutaStore((s) => (tipo === 'origen' ? s.setOrigen : s.setDestino))

  const [texto, setTexto] = useState('')
  // true mientras el usuario escribe; false al elegir una sugerencia,
  // para no volver a buscar el nombre completo que acabamos de poner.
  const [escribiendo, setEscribiendo] = useState(false)
  const [enfocado, setEnfocado] = useState(false)
  // Último lugar elegido de la lista; sirve para distinguirlo de un clic en el mapa.
  const [coordsElegidas, setCoordsElegidas] = useState<Coordenadas | null>(null)
  // Coordenada que vimos en el render anterior, para detectar cambios hechos desde fuera.
  const [coordsPrevias, setCoordsPrevias] = useState<Coordenadas | null>(coords)

  // Sincronización con el store, con el patrón de React "ajustar el estado
  // durante el render" (sin useEffect). Si la coordenada cambió desde fuera:
  //  - se volvió null  -> alguien presionó "Limpiar": vaciamos la barra.
  //  - no es la que elegimos de la lista -> vino de un clic en el mapa.
  if (coords !== coordsPrevias) {
    setCoordsPrevias(coords)
    setEscribiendo(false)
    if (coords === null) setTexto('')
    else if (coords !== coordsElegidas) setTexto(TEXTO_PUNTO_MAPA)
  }

  const { sugerencias, error } = useBusquedaPoi(texto, escribiendo)
  const listaAbierta = enfocado && sugerencias.length > 0

  const elegir = (lugar: PoiSugerencia): void => {
    setTexto(lugar.siglas ? `${lugar.siglas} - ${lugar.nombre}` : lugar.nombre)
    setEscribiendo(false) // cierra la lista
    setCoordsElegidas(lugar.coords)
    setCoords(lugar.coords) // guarda en el store: aparece el marcador en el mapa
  }

  // Enter elige la primera sugerencia; Escape cierra la lista.
  const manejarTecla = (e: KeyboardEvent<HTMLInputElement>): void => {
    if (e.key === 'Enter' && sugerencias.length > 0) elegir(sugerencias[0])
    if (e.key === 'Escape') setEscribiendo(false)
  }

  return (
    <div className="relative">
      <label className="flex items-center gap-3 rounded-full bg-slate-100 px-4 py-2.5 ring-1 ring-black/5 focus-within:ring-2 focus-within:ring-buap-azul">
        <Search className={`h-5 w-5 shrink-0 ${iconClassName}`} />
        <span className="sr-only">{label}</span>
        <input
          type="text"
          value={texto}
          placeholder={placeholder}
          onChange={(e) => {
            setTexto(e.target.value)
            setEscribiendo(true)
          }}
          // Al enfocar se selecciona todo, para reemplazar el texto escribiendo encima.
          onFocus={(e) => {
            setEnfocado(true)
            e.target.select()
          }}
          onBlur={() => setEnfocado(false)}
          onKeyDown={manejarTecla}
          role="combobox"
          aria-expanded={listaAbierta}
          aria-autocomplete="list"
          className="min-w-0 flex-1 bg-transparent text-base text-buap-marino placeholder:text-buap-marino/50 focus:outline-none"
        />
      </label>

      {/* Lista de sugerencias del Trie (máximo 8, las limita el backend) */}
      {listaAbierta && (
        <ul
          role="listbox"
          className="absolute inset-x-0 top-full z-10 mt-1 max-h-60 overflow-y-auto rounded-2xl bg-white py-1 shadow-xl ring-1 ring-black/10"
        >
          {sugerencias.map((lugar) => (
            <li
              key={lugar.id}
              role="option"
              aria-selected={false}
              // onMouseDown (y no onClick) para que se ejecute ANTES de que el
              // input pierda el foco; preventDefault evita ese blur.
              onMouseDown={(e) => {
                e.preventDefault()
                elegir(lugar)
              }}
              className="flex cursor-pointer items-center gap-2 px-4 py-2.5 text-sm text-buap-marino hover:bg-buap-azul/10"
            >
              {lugar.siglas && (
                <span className="shrink-0 rounded-md bg-buap-marino px-1.5 py-0.5 text-xs font-bold text-white">
                  {lugar.siglas}
                </span>
              )}
              <span className="truncate">{lugar.nombre}</span>
            </li>
          ))}
        </ul>
      )}

      {/* Aviso si el backend no responde */}
      {error && <p className="px-4 pt-1 text-xs font-semibold text-red-700">{error}</p>}
    </div>
  )
}

interface ResultadoRutaProps {
  metricas: MetricasRuta | null
  error: string | null
  onLimpiar: () => void
}

// Tarjeta con el resultado de la ruta (o el error) y el botón "Limpiar".
function ResultadoRuta({ metricas, error, onLimpiar }: ResultadoRutaProps) {
  return (
    <section
      aria-label="Resultado de la ruta"
      aria-live="polite" // los lectores de pantalla anuncian el resultado al aparecer
      className="pointer-events-auto w-full max-w-md rounded-2xl bg-white p-3 shadow-lg ring-1 ring-black/5"
    >
      {error && (
        <p className="mb-2 flex items-start gap-2 text-sm font-semibold text-red-700">
          <CircleExclamationPoint className="mt-0.5 h-4 w-4 shrink-0" />
          {error}
        </p>
      )}

      {metricas && (
        <dl className="grid grid-cols-3 gap-2">
          <Metrica icono={<Ruler className="h-4 w-4" />} etiqueta="Distancia" valor={`${metricas.distancia} m`} />
          <Metrica icono={<Clock className="h-4 w-4" />} etiqueta="Tiempo" valor={`${metricas.tiempo} min`} />
          <Metrica
            icono={<Waypoints className="h-4 w-4" />}
            etiqueta="Nodos explorados"
            valor={String(metricas.nodos)}
          />
        </dl>
      )}

      <button
        type="button"
        onClick={onLimpiar}
        className="mt-2 flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-full py-1.5 text-sm font-semibold text-buap-marino/70 transition hover:bg-slate-100"
      >
        <RotateCcw className="h-4 w-4" />
        Limpiar
      </button>
    </section>
  )
}

// Un dato de la tarjeta de resultados: ícono, etiqueta y valor.
function Metrica({ icono, etiqueta, valor }: { icono: React.ReactNode; etiqueta: string; valor: string }) {
  return (
    <div className="flex flex-col items-center rounded-xl bg-slate-50 px-2 py-2 text-center">
      <span className="text-buap-azul">{icono}</span>
      <dt className="mt-1 text-[11px] font-semibold uppercase tracking-wide text-buap-marino/60">{etiqueta}</dt>
      <dd className="font-titulo text-base font-extrabold text-buap-marino">{valor}</dd>
    </div>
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
