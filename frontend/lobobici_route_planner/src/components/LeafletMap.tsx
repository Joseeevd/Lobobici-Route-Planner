import L, {
    type LatLng,
    type LatLngTuple,
    type Layer,
    type LeafletMouseEvent,
    type PathOptions,
} from 'leaflet';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';
import type { Feature, FeatureCollection, Geometry } from 'geojson';
import {
    GeoJSON,
    MapContainer,
    Marker,
    Polyline,
    Popup,
    TileLayer,
    useMap,
    useMapEvents,
} from 'react-leaflet';
import { useEffect } from 'react';
import mapaRaw from '../../../../backend/src/main/resources/cu_mapa.geojson?raw';
import { useRutaStore, type Coordenadas } from '../store/useRutaStore';
import type { MapLayer } from '../types/route';

// Arreglo de los íconos rotos ("Mark") de los marcadores de origen/destino.
// Leaflet le antepone a cada ícono una carpeta que "adivina" leyendo su CSS
// (imagePath + iconUrl). Como Vite ya nos da la URL completa de la imagen,
// la ruta quedaba duplicada y la imagen no cargaba. Al borrar _getIconUrl,
// Leaflet usa directamente las URLs de mergeOptions.
delete (L.Icon.Default.prototype as { _getIconUrl?: unknown })._getIconUrl;

L.Icon.Default.mergeOptions({
    iconRetinaUrl: markerIcon2x,
    iconUrl: markerIcon,
    shadowUrl: markerShadow,
});

export interface MapFeatureProperties {
    id: string;
    nombre?: string | number;
    tipo: string;
    siglas?: string;
}

export interface MapaLeafletProps {
    activeLayer?: MapLayer;
    casetasCerradas?: string[];
    vialidadesCerradas?: string[];
    geoJsonData?: FeatureCollection<Geometry, MapFeatureProperties> | null;
}

interface SelectorPuntosProps {
    origen: Coordenadas | null;
    setOrigen: (coords: Coordenadas | null) => void;
    destino: Coordenadas | null;
    setDestino: (coords: Coordenadas | null) => void;
}

// Coordenadas centrales de Ciudad Universitaria BUAP [lat, lng]
const CENTRO_CU: LatLngTuple = [19.0052, -98.2041];

const DEFAULT_GEOJSON_DATA = JSON.parse(
    mapaRaw,
) as FeatureCollection<Geometry, MapFeatureProperties>;

// Subcomponente para capturar clics en el mapa (Origen / Destino)
function SelectorPuntos({
    origen,
    setOrigen,
    destino,
    setDestino,
}: SelectorPuntosProps) {
    useMapEvents({
        click(e: LeafletMouseEvent) {
            const punto: Coordenadas = [e.latlng.lat, e.latlng.lng];
            if (!origen) {
                setOrigen(punto);
            } else if (!destino) {
                setDestino(punto);
            } else {
                // Reinicia selección si ya había ambos puntos
                setOrigen(punto);
                setDestino(null);
            }
        },
    });
    return null;
}

// Espacio (en píxeles) que tapan las tarjetas flotantes encima del mapa, para
// que el zoom automático no deje la ruta escondida detrás de ellas.
// [izquierda, arriba] y [derecha, abajo]
const MARGEN_ESCRITORIO = { topLeft: [480, 40], bottomRight: [80, 40] } as const;
const MARGEN_CELULAR = { topLeft: [20, 190], bottomRight: [70, 270] } as const;
const ANCHO_ESCRITORIO_PX = 768; // mismo corte que el prefijo "md:" de Tailwind

// Subcomponente que mueve la cámara para que la ruta completa quede a la vista.
// Debe estar DENTRO de <MapContainer> para poder usar useMap().
function AjustarVistaARuta({ ruta }: { ruta: Coordenadas[] }) {
    const map = useMap();

    useEffect(() => {
        // Se ejecuta solo cuando llega una ruta nueva (cambia la referencia del arreglo).
        if (ruta.length < 2) return;
        const margen =
            window.innerWidth >= ANCHO_ESCRITORIO_PX ? MARGEN_ESCRITORIO : MARGEN_CELULAR;
        // latLngBounds calcula el rectángulo mínimo que contiene todos los puntos.
        map.fitBounds(L.latLngBounds(ruta), {
            paddingTopLeft: [...margen.topLeft],
            paddingBottomRight: [...margen.bottomRight],
            maxZoom: 18, // evita acercarse demasiado en rutas muy cortas
        });
    }, [map, ruta]);

    return null;
}

export default function LeafletMap({
    activeLayer = 'ambas',
    casetasCerradas,
    vialidadesCerradas,
    geoJsonData = null,
}: MapaLeafletProps) {
    const origen = useRutaStore((state) => state.origen);
    const destino = useRutaStore((state) => state.destino);
    const rutaCalculada = useRutaStore((state) => state.rutaCalculada);
    const storeCasetasCerradas = useRutaStore((state) => state.casetasCerradas);
    const storeVialidadesCerradas = useRutaStore((state) => state.vialidadesCerradas);
    const setOrigen = useRutaStore((state) => state.setOrigen);
    const setDestino = useRutaStore((state) => state.setDestino);

    const casetasActivasCerradas = casetasCerradas ?? storeCasetasCerradas;
    const vialidadesActivasCerradas = vialidadesCerradas ?? storeVialidadesCerradas;

    const filtrarCapa = (
        feature: Feature<Geometry, MapFeatureProperties>,
    ): boolean => {
        if (activeLayer === 'ninguna') return false;
        if (activeLayer === 'ambas') return true;
        const tipo = feature.properties?.tipo;
        return tipo === activeLayer || tipo === 'caseta' || tipo === 'poi';
    };

    // Estilo dinámico según el tipo de línea (ciclovía vs peatonal) y si está cerrada
    const estiloVialidad = (
        feature?: Feature<Geometry, MapFeatureProperties>,
    ): PathOptions => {
        if (!feature?.properties) {
            return { color: '#22aa44', weight: 2.5 };
        }

        const { id, tipo } = feature.properties;
        const estaCerrada = vialidadesActivasCerradas.includes(id);

        if (estaCerrada) {
            return { color: '#dc2626', weight: 4, dashArray: '6, 6' }; // Rojo punteado si está cerrada
        }
        if (tipo === 'ciclovia') {
            return { color: '#0066cc', weight: 4 }; // Azul para ciclovías
        }
        return { color: '#22aa44', weight: 2.5 }; // Verde para andadores peatonales
    };

    const pointToLayer = (
        feature: Feature<Geometry, MapFeatureProperties>,
        latlng: LatLng,
    ): Layer => {
        const { id, tipo } = feature.properties ?? { id: '', tipo: '' };

        if (tipo === 'caseta') {
            const cerrada = casetasActivasCerradas.includes(id);
            return L.circleMarker(latlng, {
                radius: 7,
                fillColor: cerrada ? '#dc2626' : '#ff8800',
                color: '#ffffff',
                weight: 2,
                opacity: 1,
                fillOpacity: 0.9,
            });
        }

        return L.circleMarker(latlng, {
            radius: 5,
            fillColor: '#122e48',
            color: '#ffffff',
            weight: 1.5,
            opacity: 1,
            fillOpacity: 0.85,
        });
    };

    // Configurar popups y estado al renderizar cada elemento del GeoJSON
    const onEachFeature = (
        feature: Feature<Geometry, MapFeatureProperties>,
        layer: Layer,
    ): void => {
        if (!feature.properties) return;

        const { id, nombre, tipo } = feature.properties;
        const titulo =
            nombre !== undefined && nombre !== '' && nombre !== 0
                ? String(nombre)
                : id;
        const cerrada =
            casetasActivasCerradas.includes(id) ||
            vialidadesActivasCerradas.includes(id);

        layer.bindPopup(
            `<strong>${titulo}</strong><br/>Tipo: ${tipo}<br/>Estado: ${cerrada ? 'Cerrada' : 'Disponible'}`,
        );
    };

    return (
        <div className="relative h-full w-full">
            <MapContainer
                center={CENTRO_CU}
                zoom={16}
                zoomControl={false}
                className="h-full w-full"
            >
                {/* Capa base gratuita de OpenStreetMap */}
                <TileLayer
                    attribution="&copy; OpenStreetMap contributors"
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                {/* Capa con tus ciclovías, andadores, casetas y POIs */}
                <GeoJSON
                    key={`${casetasActivasCerradas.join()}-${vialidadesActivasCerradas.join()}-${activeLayer}`}
                    data={geoJsonData ?? DEFAULT_GEOJSON_DATA}
                    filter={filtrarCapa}
                    style={estiloVialidad}
                    pointToLayer={pointToLayer}
                    onEachFeature={onEachFeature}
                />

                {/* Captura de clics del usuario */}
                <SelectorPuntos
                    origen={origen}
                    setOrigen={setOrigen}
                    destino={destino}
                    setDestino={setDestino}
                />

                {/* Marcadores de origen y destino */}
                {origen && (
                    <Marker position={origen}>
                        <Popup>Origen</Popup>
                    </Marker>
                )}
                {destino && (
                    <Marker position={destino}>
                        <Popup>Destino</Popup>
                    </Marker>
                )}

                {/* Dibujo de la ruta óptima devuelta por Dijkstra / A* */}
                {rutaCalculada.length > 0 && (
                    <Polyline
                        positions={rutaCalculada}
                        pathOptions={{ color: '#f59e0b', weight: 6 }}
                    />
                )}

                {/* Zoom automático para mostrar la ruta completa */}
                <AjustarVistaARuta ruta={rutaCalculada} />
            </MapContainer>
        </div>
    );
}
