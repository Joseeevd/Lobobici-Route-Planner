import { Bike, PersonStanding } from 'lucide-react'
import type { ReactNode } from 'react'
import { Modal } from './Modal'

interface LayersModalProps {
  peatonalActiva: boolean
  ciclovaActiva: boolean
  onTogglePeatonal: () => void
  onToggleCiclovia: () => void
  onClose: () => void
}

// Pantalla de capas: azul = activo, blanco = inactivo. Pueden estar ambos activos.
export function LayersModal({
  peatonalActiva,
  ciclovaActiva,
  onTogglePeatonal,
  onToggleCiclovia,
  onClose,
}: LayersModalProps) {
  return (
    <Modal title="Tipo de mapa" onClose={onClose}>
      <div className="p-5">
        <h2 className="border-b border-slate-200 pb-2 pr-10 font-titulo text-lg font-extrabold text-buap-marino">
          Tipo de mapa
        </h2>
        <div className="mt-5 grid grid-cols-2 gap-4">
          <LayerTile
            label="Peatonal"
            active={peatonalActiva}
            onClick={onTogglePeatonal}
            icon={<PersonStanding className="h-10 w-10" />}
          />
          <LayerTile
            label="Ciclovía"
            active={ciclovaActiva}
            onClick={onToggleCiclovia}
            icon={<Bike className="h-10 w-10" />}
          />
        </div>
      </div>
    </Modal>
  )
}

interface LayerTileProps {
  label: string
  active: boolean
  onClick: () => void
  icon: ReactNode
}

function LayerTile({ label, active, onClick, icon }: LayerTileProps) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className="flex cursor-pointer flex-col items-center gap-2"
    >
      <span
        className={`flex aspect-[4/3] w-full items-center justify-center rounded-xl border-2 text-buap-marino transition ${
          active
            ? 'border-buap-azul bg-buap-azul/30'
            : 'border-buap-marino/25 bg-white'
        }`}
      >
        {icon}
      </span>
      <span className="text-sm font-semibold text-buap-marino">{label}</span>
    </button>
  )
}
