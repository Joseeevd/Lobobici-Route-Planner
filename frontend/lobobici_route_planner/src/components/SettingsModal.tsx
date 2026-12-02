import { useState } from 'react'
import type { AlgoritmoRuta } from '../store/useRutaStore'
import type { Caseta, ElementoMapa } from '../types/route'
import { Modal } from './Modal'

type SeccionConfig = 'casetas' | 'ciclovias' | 'peatonal'

interface ConfigSeccionMeta {
  valor: SeccionConfig
  etiqueta: string
  columna: string
  activaLabel: string
  inactivaLabel: string
}

interface SettingsModalProps {
  casetas: Caseta[]
  ciclovias: ElementoMapa[]
  peatonales: ElementoMapa[]
  casetasCerradas: string[]
  vialidadesCerradas: string[]
  onToggleCaseta: (id: string) => void
  onToggleVialidad: (id: string) => void
  algoritmo: AlgoritmoRuta // algoritmo seleccionado ('astar' | 'dijkstra')
  onCambiarAlgoritmo: (algoritmo: AlgoritmoRuta) => void
  onClose: () => void
}

// Opciones del selector de algoritmo, con el texto que se muestra en el botón.
const OPCIONES_ALGORITMO: { valor: AlgoritmoRuta; etiqueta: string }[] = [
  { valor: 'astar', etiqueta: 'A*' },
  { valor: 'dijkstra', etiqueta: 'Dijkstra' },
]

const SECCIONES_CONFIG: Record<SeccionConfig, ConfigSeccionMeta> = {
  casetas: {
    valor: 'casetas',
    etiqueta: 'Casetas',
    columna: 'Caseta',
    activaLabel: 'Caseta activa',
    inactivaLabel: 'Caseta inactiva',
  },
  ciclovias: {
    valor: 'ciclovias',
    etiqueta: 'Ciclovías',
    columna: 'Ciclovía',
    activaLabel: 'Ciclovía activa',
    inactivaLabel: 'Ciclovía inactiva',
  },
  peatonal: {
    valor: 'peatonal',
    etiqueta: 'Peatonal',
    columna: 'Vía peatonal',
    activaLabel: 'Vía peatonal activa',
    inactivaLabel: 'Vía peatonal inactiva',
  },
}

const ORDEN_SECCIONES: SeccionConfig[] = ['casetas', 'ciclovias', 'peatonal']

interface SelectorSeccionConfigProps {
  seccion: SeccionConfig
  onCambiarSeccion: (seccion: SeccionConfig) => void
}

function SelectorSeccionConfig({
  seccion,
  onCambiarSeccion,
}: SelectorSeccionConfigProps) {
  return (
    <div
      role="tablist"
      aria-label="Secciones de configuración"
      className="grid grid-cols-3 gap-1 rounded-full bg-slate-100 p-1"
    >
      {ORDEN_SECCIONES.map((clave) => {
        const { valor, etiqueta } = SECCIONES_CONFIG[clave]
        const seleccionada = seccion === valor
        return (
          <button
            key={valor}
            type="button"
            role="tab"
            aria-selected={seleccionada}
            onClick={() => onCambiarSeccion(valor)}
            className={`cursor-pointer rounded-full py-2 font-titulo text-sm font-extrabold transition ${
              seleccionada
                ? 'bg-buap-azul text-buap-marino shadow'
                : 'text-buap-marino/60 hover:bg-white'
            }`}
          >
            {etiqueta}
          </button>
        )
      })}
    </div>
  )
}

// Pantalla de configuración:
//  1. Selector de algoritmo (A* o Dijkstra) para comparar nodos explorados.
//  2. Selector horizontal de sección (Casetas, Ciclovías, Peatonal) con tabla
//     interactiva para activar (azul) o inactivar (blanco) cada elemento.
export function SettingsModal({
  casetas,
  ciclovias,
  peatonales,
  casetasCerradas,
  vialidadesCerradas,
  onToggleCaseta,
  onToggleVialidad,
  algoritmo,
  onCambiarAlgoritmo,
  onClose,
}: SettingsModalProps) {
  const [seccion, setSeccion] = useState<SeccionConfig>('casetas')

  const meta = SECCIONES_CONFIG[seccion]
  const elementos =
    seccion === 'casetas'
      ? casetas
      : seccion === 'ciclovias'
        ? ciclovias
        : peatonales
  const cerrados = seccion === 'casetas' ? casetasCerradas : vialidadesCerradas
  const onToggle = seccion === 'casetas' ? onToggleCaseta : onToggleVialidad

  // Cuántos elementos de la sección actual NO están cerrados.
  const activas = elementos.filter((item) => !cerrados.includes(item.id)).length

  return (
    <Modal title="Configuración" onClose={onClose}>
      {/* --- Algoritmo de búsqueda --- */}
      <div className="px-4 pt-4">
        <h2 className="pr-10 font-titulo text-base font-extrabold text-buap-marino">
          Algoritmo de búsqueda
        </h2>
        {/* Control segmentado: el botón seleccionado se pinta de azul BUAP */}
        <div
          role="radiogroup"
          aria-label="Algoritmo de búsqueda"
          className="mt-2 grid grid-cols-2 gap-1 rounded-full bg-slate-100 p-1"
        >
          {OPCIONES_ALGORITMO.map(({ valor, etiqueta }) => {
            const seleccionado = algoritmo === valor
            return (
              <button
                key={valor}
                type="button"
                role="radio"
                aria-checked={seleccionado}
                onClick={() => onCambiarAlgoritmo(valor)}
                className={`cursor-pointer rounded-full py-2 font-titulo text-sm font-extrabold transition ${
                  seleccionado
                    ? 'bg-buap-azul text-buap-marino shadow'
                    : 'text-buap-marino/60 hover:bg-white'
                }`}
              >
                {etiqueta}
              </button>
            )
          })}
        </div>
        <p className="mt-2 text-xs text-buap-marino/70">
          Ambos encuentran la misma ruta óptima; A* explora menos nodos porque
          se guía con la distancia en línea recta al destino.
        </p>
      </div>

      <div className="px-4 pb-2 pt-4">
        <SelectorSeccionConfig
          seccion={seccion}
          onCambiarSeccion={setSeccion}
        />
        <p className="mt-2 text-center text-sm font-semibold text-buap-marino">
          {activas}/{elementos.length} activas
        </p>

        <ul className="mt-3 space-y-1 text-xs text-buap-marino">
          <li className="flex items-center gap-2">
            <span className="h-3.5 w-3.5 rounded-full border border-buap-azul bg-buap-azul" />
            {meta.activaLabel}
          </li>
          <li className="flex items-center gap-2">
            <span className="h-3.5 w-3.5 rounded-full border border-buap-marino/40 bg-white" />
            {meta.inactivaLabel}
          </li>
        </ul>
        <p className="mt-2 text-xs text-buap-marino/70">
          Los cambios se aplican la próxima vez que presiones "Calcular ruta".
        </p>
      </div>

      <div className="flex items-center border-b-4 border-buap-azul bg-buap-marino px-4 py-2 text-sm font-semibold text-white">
        <span>{meta.columna}</span>
      </div>

      <ul key={seccion} role="tabpanel" className="min-h-0 flex-1 overflow-y-auto">
        {elementos.map((item, i) => {
          const activa = !cerrados.includes(item.id)
          return (
            <li
              key={item.id}
              className={`flex items-center justify-between gap-3 px-4 py-3 ${
                i % 2 === 1 ? 'bg-slate-100' : 'bg-white'
              }`}
            >
              <span className="flex-1 text-base text-buap-marino">
                {item.nombre}
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={activa}
                aria-label={`${item.nombre}: ${activa ? 'activa' : 'inactiva'}`}
                onClick={() => onToggle(item.id)}
                className={`h-6 w-6 shrink-0 cursor-pointer rounded-full border-2 transition ${
                  activa
                    ? 'border-buap-azul bg-buap-azul'
                    : 'border-buap-marino/35 bg-white'
                }`}
              />
            </li>
          )
        })}
      </ul>
    </Modal>
  )
}
