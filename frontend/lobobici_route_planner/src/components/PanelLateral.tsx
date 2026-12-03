import { useMemo } from 'react';
import { useRutaStore, type AlgoritmoRuta, type Coordenadas } from '../store/useRutaStore';
import Buscador from './Buscador';
import mapaRaw from '../../../../backend/src/main/resources/cu_mapa.geojson?raw';

type TipoVialidad = 'ciclovia' | 'peatonal';

interface FeaturePropertiesBase {
    id: string;
    tipo: string;
    nombre?: string | number;
}

interface CasetaFeatureProperties extends FeaturePropertiesBase {
    tipo: 'caseta';
    nombre: string;
}

interface VialidadFeatureProperties extends FeaturePropertiesBase {
    tipo: TipoVialidad;
}

interface GeoJsonFeature {
    type: 'Feature';
    properties: FeaturePropertiesBase;
}

interface GeoJsonFeatureCollection {
    type: 'FeatureCollection';
    features: GeoJsonFeature[];
}

interface CalcularRutaResponse {
    ruta: Coordenadas[];
    distancia_m: number;
    tiempo_min: number;
    nodos_visitados: number;
}

const ALGORITMOS: readonly AlgoritmoRuta[] = ['astar', 'dijkstra'];
const API_BASE = (import.meta.env.VITE_API_URL as string | undefined) ?? '';

const geoJsonData = JSON.parse(mapaRaw) as GeoJsonFeatureCollection;

export default function PanelLateral() {
    const {
        origen,
        destino,
        casetasCerradas,
        vialidadesCerradas,
        algoritmo,
        metricas,
        setAlgoritmo,
        toggleCaseta,
        toggleVialidad,
        setResultadoRuta,
        limpiarRuta,
    } = useRutaStore();

    // Extraer casetas y vialidades directamente del GeoJSON
    const { casetas, vialidades } = useMemo(() => {
        const listaCasetas: CasetaFeatureProperties[] = [];
        const listaVialidades: VialidadFeatureProperties[] = [];

        geoJsonData.features.forEach((f) => {
            if (f.properties.tipo === 'caseta') {
                listaCasetas.push(f.properties as CasetaFeatureProperties);
            } else if (f.properties.tipo === 'ciclovia' || f.properties.tipo === 'peatonal') {
                listaVialidades.push(f.properties as VialidadFeatureProperties);
            }
        });

        return { casetas: listaCasetas, vialidades: listaVialidades };
    }, []);

    const calcularRuta = async (): Promise<void> => {
        if (!origen || !destino) return;

        const respuesta = await fetch(`${API_BASE}/api/calcular-ruta`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                origen,
                destino,
                casetas_cerradas: casetasCerradas,
                vialidades_cerradas: vialidadesCerradas,
                algoritmo,
            }),
        });

        if (!respuesta.ok) {
            throw new Error(`Error al calcular la ruta: ${respuesta.status}`);
        }

        const data: CalcularRutaResponse = await respuesta.json();
        setResultadoRuta(data.ruta, {
            distancia: data.distancia_m,
            tiempo: data.tiempo_min,
            nodos: data.nodos_visitados,
        });
    };

    return (
        <aside className="flex h-dvh w-96 shrink-0 flex-col border-l border-slate-200 bg-white p-4 shadow-md z-[1001]">
            <h1 className="text-xl font-bold text-slate-800">Lobobici CU</h1>
            <p className="mb-4 text-xs text-slate-500">Planificador de rutas multicapa BUAP</p>

            {/* 1. Buscadores con Trie */}
            <Buscador tipo="origen" label="Origen (o haz clic en el mapa)" />
            <Buscador tipo="destino" label="Destino (o haz clic en el mapa)" />

            {/* Selector de algoritmo para comparar rendimiento */}
            <div className="mb-4 flex items-center justify-between rounded-lg bg-slate-100 p-2">
                <span className="text-xs font-semibold text-slate-700">Algoritmo:</span>
                <div className="flex gap-1">
                    {ALGORITMOS.map((alg) => (
                        <button
                            key={alg}
                            onClick={() => setAlgoritmo(alg)}
                            className={`rounded px-2.5 py-1 text-xs font-medium uppercase ${algoritmo === alg
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-white text-slate-600 hover:bg-slate-200'
                                }`}
                        >
                            {alg === 'astar' ? 'A*' : 'Dijkstra'}
                        </button>
                    ))}
                </div>
            </div>

            {/* 2. Listas con scroll para casetas y vialidades */}
            <div className="flex-1 overflow-y-auto pr-1 space-y-4">
                {/* Casetas Lobobici */}
                <div>
                    <h2 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                        Casetas Lobobici ({casetas.length - casetasCerradas.length}/{casetas.length} activas)
                    </h2>
                    <div className="space-y-1.5">
                        {casetas.map((caseta) => {
                            const activa = !casetasCerradas.includes(caseta.id);
                            return (
                                <label
                                    key={caseta.id}
                                    className="flex cursor-pointer items-center justify-between rounded-md border border-slate-200 px-3 py-2 text-sm hover:bg-slate-50"
                                >
                                    <span className={activa ? 'text-slate-800' : 'text-slate-400 line-through'}>
                                        {caseta.nombre}
                                    </span>
                                    <input
                                        type="checkbox"
                                        checked={activa}
                                        onChange={() => toggleCaseta(caseta.id)}
                                        className="h-4 w-4 accent-blue-600"
                                    />
                                </label>
                            );
                        })}
                    </div>
                </div>

                {/* Vialidades */}
                <div>
                    <h2 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                        Vialidades y Andadores
                    </h2>
                    <div className="space-y-1.5">
                        {vialidades.map((via) => {
                            const activa = !vialidadesCerradas.includes(via.id);
                            return (
                                <label
                                    key={via.id}
                                    className="flex cursor-pointer items-center justify-between rounded-md border border-slate-200 px-3 py-2 text-sm hover:bg-slate-50"
                                >
                                    <div>
                                        <p className={activa ? 'text-slate-800' : 'text-slate-400 line-through'}>
                                            {via.nombre}
                                        </p>
                                        <span className="text-[11px] uppercase text-slate-400">{via.tipo}</span>
                                    </div>
                                    <input
                                        type="checkbox"
                                        checked={activa}
                                        onChange={() => toggleVialidad(via.id)}
                                        className="h-4 w-4 accent-emerald-600"
                                    />
                                </label>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* 3. Métricas y botones de acción */}
            {metricas && (
                <div className="mt-3 rounded-lg bg-amber-50 p-2.5 text-xs text-amber-900 border border-amber-200">
                    <p><strong>Distancia:</strong> {metricas.distancia} m | <strong>Tiempo:</strong> {metricas.tiempo} min</p>
                    <p><strong>Nodos explorados:</strong> {metricas.nodos}</p>
                </div>
            )}

            <div className="mt-3 flex gap-2">
                <button
                    onClick={calcularRuta}
                    disabled={!origen || !destino}
                    className="flex-1 rounded-lg bg-blue-600 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:bg-slate-300"
                >
                    Calcular Ruta
                </button>
                <button
                    onClick={limpiarRuta}
                    className="rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-600 hover:bg-slate-100"
                >
                    Limpiar
                </button>
            </div>
        </aside>
    );
}
