import {
  ArrowLeft,
  Bike,
  BookOpen,
  ChevronRight,
  ExternalLink,
  GraduationCap,
  Landmark,
  MapPin,
  Users,
} from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Modal } from './Modal'

type VistaInfo = 'principal' | 'tutorial' | 'creditos'

interface InfoModalProps {
  onClose: () => void
}

interface SimboloMapa {
  etiqueta: string
  descripcion: string
  muestra: ReactNode
}

const SIMBOLOGIA_PUNTOS: SimboloMapa[] = [
  {
    etiqueta: 'Caseta Lobobici disponible',
    descripcion: 'Estación activa para tomar o devolver bicicleta.',
    muestra: (
      <span className="inline-flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-[#ff8800] text-white shadow-sm ring-1 ring-black/15">
        <Bike className="h-3.5 w-3.5" />
      </span>
    ),
  },
  {
    etiqueta: 'Caseta Lobobici cerrada',
    descripcion: 'Estación inactiva; se excluye al calcular rutas.',
    muestra: (
      <span className="inline-flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-[#dc2626] text-white shadow-sm ring-1 ring-black/15">
        <Bike className="h-3.5 w-3.5" />
      </span>
    ),
  },
  {
    etiqueta: 'Punto de interés (POI)',
    descripcion:
      'Facultades, edificios y lugares de referencia en CU con ícono representativo (siempre activos).',
    muestra: (
      <span className="inline-flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-[#122e48] text-white shadow-sm ring-1 ring-black/15">
        <Landmark className="h-3 w-3" />
      </span>
    ),
  },
  {
    etiqueta: 'Marcador de origen / destino',
    descripcion: 'Puntos seleccionados para trazar tu recorrido.',
    muestra: <MapPin className="h-5 w-5 text-blue-600" />,
  },
]

const SIMBOLOGIA_LINEAS: SimboloMapa[] = [
  {
    etiqueta: 'Ciclovía disponible',
    descripcion: 'Tramo habilitado para circular en bicicleta.',
    muestra: <span className="inline-block h-1.5 w-8 rounded-full bg-[#0066cc]" />,
  },
  {
    etiqueta: 'Vía peatonal disponible',
    descripcion: 'Andador habilitado para caminar.',
    muestra: <span className="inline-block h-1 w-8 rounded-full bg-[#22aa44]" />,
  },
  {
    etiqueta: 'Vialidad cerrada',
    descripcion: 'Ciclovía o vía peatonal deshabilitada temporalmente.',
    muestra: (
      <span className="inline-block w-8 border-t-[3px] border-dashed border-[#dc2626]" />
    ),
  },
  {
    etiqueta: 'Ruta óptima: tramo a pie',
    descripcion:
      'Parte del recorrido calculado (A* o Dijkstra) que se hace caminando, incluido el trayecto hacia o desde una caseta.',
    muestra: <span className="inline-block h-2 w-8 rounded-full bg-[#f59e0b]" />,
  },
  {
    etiqueta: 'Ruta óptima: tramo en bicicleta',
    descripcion:
      'Parte del recorrido calculado que se hace en Lobobici sobre ciclovía, entre dos casetas.',
    muestra: <span className="inline-block h-2 w-8 rounded-full bg-[#7c3aed]" />,
  },
]

const PASOS_TUTORIAL: { titulo: string; detalle: string }[] = [
  {
    titulo: '1. Elige origen y destino',
    detalle:
      'Escribe el nombre o siglas de un lugar en los buscadores superiores, o haz clic directamente sobre dos puntos del mapa.',
  },
  {
    titulo: '2. Calcula la ruta óptima',
    detalle:
      'Presiona "Calcular ruta" para trazar el camino más conveniente y consultar la distancia, el tiempo estimado y los nodos explorados.',
  },
  {
    titulo: '3. Activa o cierra casetas y vialidades',
    detalle:
      'Haz clic sobre una caseta, ciclovía o vía peatonal en el mapa para alternar su estado desde su cuadro de diálogo, o administra todas desde el botón de Configuración (donde también puedes elegir entre A* y Dijkstra).',
  },
  {
    titulo: '4. Filtra capas o limpia la selección',
    detalle:
      'Usa el botón de Capas para mostrar u ocultar ciclovías y vías peatonales, y el botón de Limpiar para reiniciar origen, destino y ruta.',
  },
]

// Datos de ejemplo para completar/actualizar posteriormente.
const CREDITOS = {
  integrantes: [
    'Jedryk Neizer Blanco Pastrana',
    'Alejandro Antonio Nicolás Parra',
    'Lenin Rojas Sánchez',
    'Josecarlo Villaseñor Durante'
  ],
  materia: 'Estructuras de Datos con Aplicaciones',
  docente: 'M.C. Yalú Galicia Hernández',
  repositorioUrl: 'https://github.com/Joseeevd/Lobobici-Route-Planner',
  repositorioEtiqueta: 'Joseeevd/Lobobici-Route-Planner',
} as const

function SubvistaHeader({
  titulo,
  onRegresar,
}: {
  titulo: string
  onRegresar: () => void
}) {
  return (
    <div className="flex items-center gap-2 border-b border-slate-200 px-5 pb-3 pt-4 pr-14">
      <button
        type="button"
        onClick={onRegresar}
        aria-label="Regresar a información"
        className="flex cursor-pointer items-center gap-1 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-bold text-buap-marino transition hover:bg-slate-200"
      >
        <ArrowLeft className="h-4 w-4" />
        Regresar
      </button>
      <h2 className="font-titulo text-lg font-extrabold text-buap-marino">
        {titulo}
      </h2>
    </div>
  )
}

function GrupoSimbologia({
  titulo,
  items,
}: {
  titulo: string
  items: SimboloMapa[]
}) {
  return (
    <section>
      <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-buap-marino/60">
        {titulo}
      </h3>
      <ul className="space-y-2">
        {items.map((item) => (
          <li
            key={item.etiqueta}
            className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2"
          >
            <span className="flex w-9 shrink-0 items-center justify-center">
              {item.muestra}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-buap-marino">
                {item.etiqueta}
              </p>
              <p className="text-xs text-buap-marino/70">{item.descripcion}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function InfoModal({ onClose }: InfoModalProps) {
  const [vista, setVista] = useState<VistaInfo>('principal')

  return (
    <Modal title="Información" onClose={onClose}>
      {vista === 'principal' && (
        <>
          <div className="border-b border-slate-200 px-5 pb-3 pt-5 pr-14">
            <h2 className="font-titulo text-lg font-extrabold text-buap-marino">
              Información
            </h2>
            <p className="text-xs text-buap-marino/70">
              Simbología y guía de colores del mapa
            </p>
          </div>

          <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-5 py-4">
            <GrupoSimbologia
              titulo="Puntos y marcadores"
              items={SIMBOLOGIA_PUNTOS}
            />
            <GrupoSimbologia
              titulo="Líneas y rutas"
              items={SIMBOLOGIA_LINEAS}
            />

            <div className="grid grid-cols-1 gap-2 border-t border-slate-200 pt-4 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setVista('tutorial')}
                className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-left text-sm font-bold text-buap-marino transition hover:border-buap-azul hover:bg-buap-azul/10"
              >
                <span className="flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-buap-azul" />
                  Tutorial de uso
                </span>
                <ChevronRight className="h-4 w-4 text-buap-marino/50" />
              </button>

              <button
                type="button"
                onClick={() => setVista('creditos')}
                className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-left text-sm font-bold text-buap-marino transition hover:border-buap-azul hover:bg-buap-azul/10"
              >
                <span className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-buap-azul" />
                  Créditos
                </span>
                <ChevronRight className="h-4 w-4 text-buap-marino/50" />
              </button>
            </div>
          </div>
        </>
      )}

      {vista === 'tutorial' && (
        <>
          <SubvistaHeader
            titulo="Tutorial de uso"
            onRegresar={() => setVista('principal')}
          />
          <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-5 py-4">
            <p className="text-sm text-buap-marino/80">
              Lobobici Route Planner te ayuda a encontrar rutas óptimas dentro de
              Ciudad Universitaria BUAP combinando andadores peatonales,
              ciclovías y casetas Lobobici.
            </p>
            <ol className="space-y-2.5">
              {PASOS_TUTORIAL.map((paso) => (
                <li
                  key={paso.titulo}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 p-3"
                >
                  <h3 className="text-sm font-bold text-buap-marino">
                    {paso.titulo}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-buap-marino/75">
                    {paso.detalle}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </>
      )}

      {vista === 'creditos' && (
        <>
          <SubvistaHeader
            titulo="Créditos"
            onRegresar={() => setVista('principal')}
          />
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-4">
            <section className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
              <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-buap-marino/60">
                <Users className="h-4 w-4 text-buap-azul" />
                Integrantes
              </h3>
              <ul className="mt-2 space-y-1.5 text-sm font-medium text-buap-marino">
                {CREDITOS.integrantes.map((nombre) => (
                  <li key={nombre} className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-buap-azul" />
                    {nombre}
                  </li>
                ))}
              </ul>
            </section>

            <section className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
              <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-buap-marino/60">
                <GraduationCap className="h-4 w-4 text-buap-azul" />
                Información académica
              </h3>
              <dl className="mt-2 space-y-1.5 text-sm text-buap-marino">
                <div>
                  <dt className="text-xs font-semibold text-buap-marino/60">
                    Materia
                  </dt>
                  <dd className="font-semibold">{CREDITOS.materia}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold text-buap-marino/60">
                    Docente
                  </dt>
                  <dd className="font-semibold">{CREDITOS.docente}</dd>
                </div>
              </dl>
            </section>

            <section className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-buap-marino/60">
                Repositorio
              </h3>
              <a
                href={CREDITOS.repositorioUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex items-center gap-1.5 text-sm font-bold text-buap-marino underline decoration-buap-azul decoration-2 underline-offset-4 hover:text-buap-azul"
              >
                {CREDITOS.repositorioEtiqueta}
                <ExternalLink className="h-4 w-4" />
              </a>
            </section>
          </div>
        </>
      )}
    </Modal>
  )
}
