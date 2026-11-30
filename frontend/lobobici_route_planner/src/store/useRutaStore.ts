import { create } from 'zustand';

export type Coordenadas = [number, number]; // [lat, lng]
export type AlgoritmoRuta = 'astar' | 'dijkstra';

export interface MetricasRuta {
    distancia: number;
    tiempo: number;
    nodos: number;
}

export interface RutaState {
    origen: Coordenadas | null;
    destino: Coordenadas | null;
    casetasCerradas: string[];
    vialidadesCerradas: string[];
    algoritmo: AlgoritmoRuta;
    rutaCalculada: Coordenadas[];
    metricas: MetricasRuta | null;

    setOrigen: (coords: Coordenadas | null) => void;
    setDestino: (coords: Coordenadas | null) => void;
    setAlgoritmo: (algoritmo: AlgoritmoRuta) => void;
    setResultadoRuta: (ruta: Coordenadas[], metricas: MetricasRuta | null) => void;
    toggleCaseta: (id: string) => void;
    toggleVialidad: (id: string) => void;
    limpiarRuta: () => void;
}

export const useRutaStore = create<RutaState>((set) => ({
    origen: null,
    destino: null,
    casetasCerradas: [],
    vialidadesCerradas: [],
    algoritmo: 'astar',
    rutaCalculada: [],
    metricas: null,

    setOrigen: (coords) => set({ origen: coords }),
    setDestino: (coords) => set({ destino: coords }),
    setAlgoritmo: (algoritmo) => set({ algoritmo }),
    setResultadoRuta: (ruta, metricas) => set({ rutaCalculada: ruta, metricas }),

    // Activar / desactivar una caseta por su ID
    toggleCaseta: (id) =>
        set((state) => ({
            casetasCerradas: state.casetasCerradas.includes(id)
                ? state.casetasCerradas.filter((item) => item !== id)
                : [...state.casetasCerradas, id],
        })),

    // Activar / desactivar una vialidad por su ID
    toggleVialidad: (id) =>
        set((state) => ({
            vialidadesCerradas: state.vialidadesCerradas.includes(id)
                ? state.vialidadesCerradas.filter((item) => item !== id)
                : [...state.vialidadesCerradas, id],
        })),

    limpiarRuta: () => set({ origen: null, destino: null, rutaCalculada: [], metricas: null }),
}));
