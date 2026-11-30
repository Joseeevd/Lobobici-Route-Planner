import { useState, useEffect, useRef, type ChangeEvent } from 'react';
import { useRutaStore, type Coordenadas } from '../store/useRutaStore';

interface BuscadorProps {
    tipo?: 'origen' | 'destino';
    label?: string;
}

interface PoiSugerencia {
    id: string;
    nombre: string;
    siglas?: string | null;
    coords: Coordenadas;
}

const API_BASE = (import.meta.env.VITE_API_URL as string | undefined) ?? '';

export default function Buscador({ tipo = 'destino', label = '¿A dónde vas?' }: BuscadorProps) {
    const [query, setQuery] = useState<string>('');
    const [sugerencias, setSugerencias] = useState<PoiSugerencia[]>([]);
    const [abierto, setAbierto] = useState<boolean>(false);
    const omitirSiguienteBusquedaRef = useRef<boolean>(false);

    const setOrigen = useRutaStore((state) => state.setOrigen);
    const setDestino = useRutaStore((state) => state.setDestino);

    useEffect(() => {
        if (omitirSiguienteBusquedaRef.current) {
            omitirSiguienteBusquedaRef.current = false;
            return;
        }

        const prefijo = query.trim();
        if (prefijo.length < 1) {
            return;
        }

        const controller = new AbortController();

        // Consulta al Trie en el backend Spring Boot
        const timer = setTimeout(async () => {
            try {
                const res = await fetch(
                    `${API_BASE}/api/buscar-poi?prefijo=${encodeURIComponent(prefijo)}`,
                    { signal: controller.signal },
                );
                if (!res.ok) {
                    throw new Error(`Error HTTP ${res.status}`);
                }
                const contentType = res.headers.get('content-type') ?? '';
                if (!contentType.includes('application/json')) {
                    throw new Error('La respuesta del backend no es JSON (verifica que el servidor Spring Boot esté activo en el puerto 8080)');
                }
                const data: PoiSugerencia[] = await res.json();
                setSugerencias(data);
                setAbierto(data.length > 0);
            } catch (err) {
                if (err instanceof DOMException && err.name === 'AbortError') {
                    return;
                }
                console.error('Error consultando Trie:', err);
            }
        }, 150); // Pequeño debounce para no saturar peticiones

        return () => {
            clearTimeout(timer);
            controller.abort();
        };
    }, [query]);

    const handleInputChange = (e: ChangeEvent<HTMLInputElement>): void => {
        const valor = e.target.value;
        setQuery(valor);

        if (valor.trim().length < 1) {
            setSugerencias([]);
            setAbierto(false);
        }
    };

    const seleccionarLugar = (lugar: PoiSugerencia): void => {
        omitirSiguienteBusquedaRef.current = true;
        setQuery(`${lugar.siglas ? `${lugar.siglas} - ` : ''}${lugar.nombre}`);
        setAbierto(false);

        if (tipo === 'origen') {
            setOrigen(lugar.coords);
        } else {
            setDestino(lugar.coords);
        }
    };

    return (
        <div className="relative mb-3">
            <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">
                {label}
            </label>
            <input
                type="text"
                value={query}
                onChange={handleInputChange}
                placeholder="Ej. FCC, Biblioteca Central, DGAE..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />

            {abierto && sugerencias.length > 0 && (
                <ul className="absolute z-50 mt-1 max-h-48 w-full overflow-y-auto rounded-lg border border-slate-200 bg-white shadow-lg">
                    {sugerencias.map((item) => (
                        <li
                            key={item.id}
                            onClick={() => seleccionarLugar(item)}
                            className="cursor-pointer px-3 py-2 text-sm hover:bg-blue-50 border-b last:border-none"
                        >
                            {item.siglas && (
                                <span className="mr-2 rounded bg-blue-100 px-1.5 py-0.5 text-xs font-bold text-blue-700">
                                    {item.siglas}
                                </span>
                            )}
                            <span className="text-slate-800">{item.nombre}</span>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
