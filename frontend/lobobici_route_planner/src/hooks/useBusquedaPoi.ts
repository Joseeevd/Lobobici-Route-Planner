import { useEffect, useState } from 'react'
import type { Coordenadas } from '../store/useRutaStore'

/** Un punto de interés tal como lo regresa GET /api/buscar-poi (record Poi en Java). */
export interface PoiSugerencia {
  id: string
  nombre: string
  siglas?: string | null
  coords: Coordenadas // [lat, lng], ya en el orden que usa Leaflet
}

// En desarrollo queda vacío y Vite redirige "/api" al puerto 8080 (vite.config.ts).
// En producción se define VITE_API_URL con la URL del backend desplegado.
const API_BASE = (import.meta.env.VITE_API_URL as string | undefined) ?? ''

// Debounce: esperamos 150 ms sin que el usuario teclee antes de consultar.
// Así, escribir "biblioteca" hace 1 petición y no 10.
const ESPERA_MS = 150

/**
 * Hook de autocompletado: consulta el Trie del backend con el texto escrito.
 *
 * Es la misma lógica que ya funciona en `Buscador.tsx`, separada en un hook
 * para poder reutilizarla en las barras de búsqueda del diseño nuevo.
 *
 * @param texto      lo que el usuario lleva escrito en la barra
 * @param habilitado false para no buscar (por ejemplo, justo después de elegir
 *                   una sugerencia, cuando la barra ya muestra el nombre completo)
 */
export function useBusquedaPoi(texto: string, habilitado: boolean = true) {
  const [sugerencias, setSugerencias] = useState<PoiSugerencia[]>([])
  const [error, setError] = useState<string | null>(null)

  const prefijo = texto.trim()
  const debeBuscar = habilitado && prefijo.length > 0

  useEffect(() => {
    if (!debeBuscar) return

    // AbortController cancela la petición anterior si el usuario sigue escribiendo,
    // para que una respuesta vieja no sobrescriba a una más nueva.
    const controller = new AbortController()

    const timer = setTimeout(async () => {
      try {
        const res = await fetch(
          `${API_BASE}/api/buscar-poi?prefijo=${encodeURIComponent(prefijo)}`,
          { signal: controller.signal },
        )
        const esJson = (res.headers.get('content-type') ?? '').includes('application/json')
        if (!res.ok || !esJson) {
          throw new Error(`Respuesta inválida del servidor (HTTP ${res.status})`)
        }
        setSugerencias((await res.json()) as PoiSugerencia[])
        setError(null)
      } catch (err) {
        // Cancelar a propósito no es un error real: no lo mostramos.
        if (err instanceof DOMException && err.name === 'AbortError') return
        console.error('Error consultando el Trie:', err)
        setSugerencias([])
        setError('No se pudo conectar con el servidor. ¿Está corriendo el backend?')
      }
    }, ESPERA_MS)

    // Limpieza: corre antes del siguiente efecto (nueva letra) o al desmontar.
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [prefijo, debeBuscar])

  // Si no se debe buscar, no mostramos resultados viejos de una búsqueda anterior.
  return {
    sugerencias: debeBuscar ? sugerencias : [],
    error: debeBuscar ? error : null,
  }
}
