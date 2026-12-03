import type { Caseta, ElementoMapa } from '../types/route'
// "?raw" le pide a Vite el archivo como texto plano. Es el MISMO GeoJSON que
// carga el backend, así que los ids de las casetas siempre coinciden con los
// que espera /api/calcular-ruta.
import mapaRaw from '../../../../backend/src/main/resources/cu_mapa.geojson?raw'

// Solo describimos los campos que leemos del GeoJSON; lo demás se ignora.
interface FeatureMapa {
  properties: {
    id: string
    tipo: string
    nombre?: string | number | null
  }
}

interface ColeccionMapa {
  features: FeatureMapa[]
}

// Se parsea una sola vez, cuando se importa el módulo, y no en cada render.
const mapa = JSON.parse(mapaRaw) as ColeccionMapa

function extraerPorTipo(tipo: 'caseta' | 'ciclovia' | 'peatonal'): ElementoMapa[] {
  return mapa.features
    .filter((f) => f.properties.tipo === tipo)
    .map((f) => {
      const { id, nombre } = f.properties
      const nombreValido =
        nombre !== undefined && nombre !== null && nombre !== '' && nombre !== 0
          ? String(nombre)
          : id
      return { id, nombre: nombreValido }
    })
    // localeCompare con 'es' y numeric ordena bien acentos y sufijos numéricos (p1..p97, via_01..via_43)
    .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es', { numeric: true }))
}

/**
 * Las 20 casetas Lobobici reales del mapa, ordenadas alfabéticamente.
 *
 * Reemplaza a la lista provisional de `data/casetas.ts`, cuyos ids
 * ("computacion", "arquitectura"...) no existen en el GeoJSON. Por eso,
 * desactivar una caseta desde esa lista no cambiaba la ruta calculada.
 */
export const CASETAS_MAPA: Caseta[] = extraerPorTipo('caseta')

export const CICLOVIAS_MAPA: ElementoMapa[] = extraerPorTipo('ciclovia')

export const PEATONALES_MAPA: ElementoMapa[] = extraerPorTipo('peatonal')
