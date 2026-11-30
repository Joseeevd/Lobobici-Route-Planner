import { useState, useEffect, type ChangeEvent } from 'react';
import { useRutaStore, type Coordenadas } from '../store/useRutaStore';

interface BuscadorProps {
    tipo?: 'origen' | 'destino';
    label?: string;
}

interface PoiSugerencia {
    id: string;
    nombre: string;
    siglas?: string;
    coords: Coordenadas;
}

export default function Buscador({ tipo = 'destino', label = '¿A dónde vas?' }: BuscadorProps) {
    const [query, setQuery] = useState<string>('');
    const [sugerencias, setSugerencias] = useState<PoiSugerencia[]>([]);
    const [abierto, setAbierto] = useState<boolean>(false);

    const setOrigen = useRutaStore((state) => state.setOrigen);
    const setDestino = useRutaStore((state) => state.setDestino);

    useEffect(() => {
        if (query.trim().length < 1) {
            return;
        }

        let activo = true;

        // Consulta al Trie en el backend Python
        const timer = setTimeout(async () => {
            try {
                const res = await fetch(`/api/buscar-poi?prefijo=${encodeURIComponent(query)}`);
                if (!res.ok) {
                    throw new Error(`Error HTTP ${res.status}`);
                }
                const data: PoiSugerencia[] = await res.json();
                if (activo) {
                    setSugerencias(data);
                    setAbierto(true);
                }
            } catch (err) {
                console.error('Error consultando Trie:', err);
            }
        }, 150); // Pequeño debounce para no saturar peticiones

        return () => {
            activo = false;
            clearTimeout(timer);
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
