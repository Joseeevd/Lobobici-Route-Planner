import { useState } from 'react'
import { useRutaStore, type Coordenadas } from '../store/useRutaStore'

// Forma del JSON que regresa POST /api/calcular-ruta (record RutaResultado en Java).
interface CalcularRutaResponse {
  ruta: Coordenadas[] // lista de puntos [lat, lng] desde el origen hasta el destino
  distancia_m: number
  tiempo_min: number
  nodos_visitados: number
}

// Igual que en useBusquedaPoi: vacío en desarrollo (proxy de Vite), URL real en producción.
const API_BASE = (import.meta.env.VITE_API_URL as string | undefined) ?? ''

/**
 * Hook que pide la ruta al backend y guarda el resultado en el store global.
 *
 * Es la misma petición que hace `PanelLateral.tsx`, con dos mejoras:
 *  - `cargando`: permite mostrar "Calculando…" y evitar dobles clics.
 *  - `error`: un mensaje para el usuario si el backend no responde o si no
 *    existe ruta (por ejemplo, porque se cerraron demasiadas casetas o vialidades).
 */
export function useCalcularRuta() {
  // Datos de entrada: los toma directamente del store (Zustand).
  const origen = useRutaStore((s) => s.origen)
  const destino = useRutaStore((s) => s.destino)
  const casetasCerradas = useRutaStore((s) => s.casetasCerradas)
  const vialidadesCerradas = useRutaStore((s) => s.vialidadesCerradas)
  const algoritmo = useRutaStore((s) => s.algoritmo)
  const setResultadoRuta = useRutaStore((s) => s.setResultadoRuta)
  const limpiarRuta = useRutaStore((s) => s.limpiarRuta)

  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Solo se puede calcular si hay origen y destino y no hay otra petición en curso.
  const puedeCalcular = origen !== null && destino !== null && !cargando

  const calcular = async (): Promise<void> => {
    if (!origen || !destino || cargando) return

    setCargando(true)
    setError(null)
    try {
      const res = await fetch(`${API_BASE}/api/calcular-ruta`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        // Los nombres con guion bajo coinciden con @JsonProperty de RutaRequest.java
        body: JSON.stringify({
          origen,
          destino,
          casetas_cerradas: casetasCerradas,
          vialidades_cerradas: vialidadesCerradas,
          algoritmo,
        }),
      })
      const esJson = (res.headers.get('content-type') ?? '').includes('application/json')
      if (!res.ok || !esJson) {
        throw new Error(`Respuesta inválida del servidor (HTTP ${res.status})`)
      }

      const data = (await res.json()) as CalcularRutaResponse

      // El backend regresa una ruta vacía cuando Dijkstra / A* no pueden llegar
      // al destino (ver Dijkstra.reconstruir).
      if (data.ruta.length === 0) {
        setResultadoRuta([], null)
        setError('No hay ruta posible con las casetas y vialidades cerradas.')
        return
      }

      setResultadoRuta(data.ruta, {
        distancia: data.distancia_m,
        tiempo: data.tiempo_min,
        nodos: data.nodos_visitados,
      })
    } catch (err) {
      console.error('Error calculando la ruta:', err)
      setError('No se pudo conectar con el servidor. ¿Está corriendo el backend?')
    } finally {
      // finally se ejecuta siempre, haya salido bien o mal (incluso con el return de arriba).
      setCargando(false)
    }
  }

  // Borra origen, destino y ruta del store, y también el mensaje de error de este hook.
  const limpiar = (): void => {
    limpiarRuta()
    setError(null)
  }

  return { calcular, limpiar, cargando, error, puedeCalcular }
}
