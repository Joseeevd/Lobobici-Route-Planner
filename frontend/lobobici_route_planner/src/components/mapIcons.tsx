import L from 'leaflet'
import {
  Activity,
  Atom,
  Bike,
  BookOpen,
  Briefcase,
  Building2,
  Bus,
  ClipboardList,
  Cpu,
  Dna,
  DraftingCompass,
  Dumbbell,
  Flag,
  FlaskConical,
  Globe,
  Landmark,
  Languages,
  MapPin,
  Medal,
  Mic,
  Monitor,
  Presentation,
  Scale,
  School,
  Sigma,
  Trees,
  TrendingUp,
  Trophy,
  Waves,
  type LucideIcon,
} from 'lucide-react'
import { createElement, type ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

const POI_ICONOS: Record<string, LucideIcon> = {
  poi_arena: Medal,
  poi_torre: Building2,
  poi_pabellon: Flag,
  poi_jardin: Trees,
  poi_FCQ: FlaskConical,
  poi_rectoria: Landmark,
  poi_CAALE: Languages,
  poi_STU: Bus,
  poi_ARQ: DraftingCompass,
  poi_lago: Waves,
  poi_FCC: Monitor,
  poi_FIQ: Atom,
  poi_FCE: Cpu,
  poi_ADM: Briefcase,
  poi_DER: Scale,
  poi_ECO: TrendingUp,
  poi_FM: Sigma,
  poi_estadio: Trophy,
  poi_antrop: Globe,
  poi_DAE: ClipboardList,
  poi_biblioteca: BookOpen,
  poi_seminarios: Presentation,
  poi_EMA: School,
  poi_convenciones: Mic,
  poi_BIO: Dna,
  poi_FCF: Dumbbell,
  poi_CDU: Activity,
}

const cacheIconos = new Map<string, L.DivIcon>()

function crearDivIcon(icono: ReactNode, fondo: string, tamano: number): L.DivIcon {
  const svg = renderToStaticMarkup(icono)
  const html = `<div style="display:flex;align-items:center;justify-content:center;width:${tamano}px;height:${tamano}px;border-radius:9999px;background:${fondo};color:#ffffff;border:2px solid #ffffff;box-shadow:0 2px 6px rgba(0,0,0,0.35);">${svg}</div>`
  return L.divIcon({
    html,
    className: '',
    iconSize: [tamano, tamano],
    iconAnchor: [tamano / 2, tamano / 2],
    popupAnchor: [0, -tamano / 2],
  })
}

export function obtenerIconoCaseta(cerrada: boolean): L.DivIcon {
  const clave = cerrada ? 'caseta-cerrada' : 'caseta-disponible'
  const existente = cacheIconos.get(clave)
  if (existente) return existente

  const icono = crearDivIcon(
    createElement(Bike, { size: 15, strokeWidth: 2.2 }),
    cerrada ? '#dc2626' : '#ff8800',
    28,
  )
  cacheIconos.set(clave, icono)
  return icono
}

export function obtenerIconoPoi(id: string): L.DivIcon {
  const clave = `poi-${id}`
  const existente = cacheIconos.get(clave)
  if (existente) return existente

  const Icono = POI_ICONOS[id] ?? MapPin
  const icono = crearDivIcon(
    createElement(Icono, { size: 14, strokeWidth: 2.2 }),
    '#122e48',
    26,
  )
  cacheIconos.set(clave, icono)
  return icono
}
