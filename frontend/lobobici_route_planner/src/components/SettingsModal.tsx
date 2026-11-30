import { MapPin } from 'lucide-react'
import type { Caseta } from '../types/route'
import { Modal } from './Modal'

interface SettingsModalProps {
  casetas: Caseta[]
  casetasCerradas: string[]
  onToggleCaseta: (id: string) => void
  onClose: () => void
}

// Pantalla de configuración (estilo casetas.png): lista de casetas con un
// círculo que se toca para activarla (verde) o inactivarla (rojo).
export function SettingsModal({
  casetas,
  casetasCerradas,
  onToggleCaseta,
  onClose,
}: SettingsModalProps) {
  return (
    <Modal title="Configuración: casetas" onClose={onClose}>
      <div className="px-4 pb-2 pt-4">
        <div className="mx-auto flex w-fit items-center gap-2 rounded-xl bg-buap-marino px-5 py-2 text-white">
          <MapPin className="h-5 w-5" />
          <h2 className="font-titulo text-lg font-extrabold">Casetas</h2>
        </div>

        <ul className="mt-3 space-y-1 text-xs text-buap-marino">
          <li className="flex items-center gap-2">
            <span className="h-3.5 w-3.5 rounded-full bg-area-salud" />
            Caseta activa
          </li>
          <li className="flex items-center gap-2">
            <span className="h-3.5 w-3.5 rounded-full bg-red-500" />
            Caseta inactiva
          </li>
        </ul>
      </div>

      <div className="flex items-center justify-between border-b-4 border-buap-azul bg-buap-marino px-4 py-2 text-sm font-semibold text-white">
        <span>Caseta</span>
        <MapPin className="h-4 w-4" />
      </div>

      <ul className="overflow-y-auto">
        {casetas.map((caseta, i) => {
          const activa = !casetasCerradas.includes(caseta.id)
          return (
            <li
              key={caseta.id}
              className={`flex items-center gap-3 px-4 py-3 ${
                i % 2 === 1 ? 'bg-slate-100' : 'bg-white'
              }`}
            >
              <button
                type="button"
                role="switch"
                aria-checked={activa}
                aria-label={`${caseta.nombre}: ${activa ? 'activa' : 'inactiva'}`}
                onClick={() => onToggleCaseta(caseta.id)}
                className={`h-6 w-6 shrink-0 cursor-pointer rounded-full border-2 transition ${
                  activa
                    ? 'border-area-salud bg-area-salud'
                    : 'border-red-500 bg-red-500'
                }`}
              />
              <span className="flex-1 text-base text-buap-marino">
                {caseta.nombre}
              </span>
              <MapPin className="h-5 w-5 text-buap-azul" />
            </li>
          )
        })}
      </ul>
    </Modal>
  )
}
