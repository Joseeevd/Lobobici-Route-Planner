import type { Caseta } from '../types/route'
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

/**
 * Las 20 casetas Lobobici reales del mapa, ordenadas alfabéticamente.
 *
 * Reemplaza a la lista provisional de `data/casetas.ts`, cuyos ids
 * ("computacion", "arquitectura"...) no existen en el GeoJSON. Por eso,
 * desactivar una caseta desde esa lista no cambiaba la ruta calculada.
 */
export const CASETAS_MAPA: Caseta[] = mapa.features
  .filter((f) => f.properties.tipo === 'caseta')
  .map((f) => ({
    id: f.properties.id, // ej. "caseta_STU": el mismo id que usa el backend
    nombre: String(f.properties.nombre ?? f.properties.id),
  }))
  // localeCompare con 'es' ordena bien los acentos ("Cultura Física" después de "CAALE")
  .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))
