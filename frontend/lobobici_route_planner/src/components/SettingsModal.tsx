import type { AlgoritmoRuta } from '../store/useRutaStore'
import type { Caseta } from '../types/route'
import { Modal } from './Modal'

interface SettingsModalProps {
  casetas: Caseta[]
  casetasCerradas: string[]
  onToggleCaseta: (id: string) => void
  algoritmo: AlgoritmoRuta // algoritmo seleccionado ('astar' | 'dijkstra')
  onCambiarAlgoritmo: (algoritmo: AlgoritmoRuta) => void
  onClose: () => void
}

// Opciones del selector de algoritmo, con el texto que se muestra en el botón.
const OPCIONES_ALGORITMO: { valor: AlgoritmoRuta; etiqueta: string }[] = [
  { valor: 'astar', etiqueta: 'A*' },
  { valor: 'dijkstra', etiqueta: 'Dijkstra' },
]

// Pantalla de configuración:
//  1. Selector de algoritmo (A* o Dijkstra) para comparar nodos explorados.
//  2. Lista de casetas con un círculo a la derecha que se toca para
//     activarla (azul) o inactivarla (blanco).
export function SettingsModal({
  casetas,
  casetasCerradas,
  onToggleCaseta,
  algoritmo,
  onCambiarAlgoritmo,
  onClose,
}: SettingsModalProps) {
  // Cuántas casetas de esta lista NO están cerradas.
  const activas = casetas.filter((c) => !casetasCerradas.includes(c.id)).length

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
        <div className="mx-auto flex w-fit items-center rounded-xl bg-buap-marino px-5 py-2 text-white">
          <h2 className="font-titulo text-lg font-extrabold">Casetas</h2>
        </div>
        <p className="mt-2 text-center text-sm font-semibold text-buap-marino">
          {activas}/{casetas.length} activas
        </p>

        <ul className="mt-3 space-y-1 text-xs text-buap-marino">
          <li className="flex items-center gap-2">
            <span className="h-3.5 w-3.5 rounded-full border border-buap-azul bg-buap-azul" />
            Caseta activa
          </li>
          <li className="flex items-center gap-2">
            <span className="h-3.5 w-3.5 rounded-full border border-buap-marino/40 bg-white" />
            Caseta inactiva
          </li>
        </ul>
        <p className="mt-2 text-xs text-buap-marino/70">
          Los cambios se aplican la próxima vez que presiones "Calcular ruta".
        </p>
      </div>

      <div className="flex items-center border-b-4 border-buap-azul bg-buap-marino px-4 py-2 text-sm font-semibold text-white">
        <span>Caseta</span>
      </div>

      <ul className="overflow-y-auto">
        {casetas.map((caseta, i) => {
          const activa = !casetasCerradas.includes(caseta.id)
          return (
            <li
              key={caseta.id}
              className={`flex items-center justify-between gap-3 px-4 py-3 ${
                i % 2 === 1 ? 'bg-slate-100' : 'bg-white'
              }`}
            >
              <span className="flex-1 text-base text-buap-marino">
                {caseta.nombre}
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={activa}
                aria-label={`${caseta.nombre}: ${activa ? 'activa' : 'inactiva'}`}
                onClick={() => onToggleCaseta(caseta.id)}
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
