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
import { useEffect, useState } from 'react';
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

interface PopupFeatureState {
    feature: MapFeatureProperties;
    latlng: LatLngTuple;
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
    const toggleCaseta = useRutaStore((state) => state.toggleCaseta);
    const toggleVialidad = useRutaStore((state) => state.toggleVialidad);
    const [popupSeleccionado, setPopupSeleccionado] = useState<PopupFeatureState | null>(null);

    const casetasActivasCerradas = casetasCerradas ?? storeCasetasCerradas;
    const vialidadesActivasCerradas = vialidadesCerradas ?? storeVialidadesCerradas;

    const esTipoVisible = (tipo?: string): boolean => {
        if (activeLayer === 'ninguna') return false;
        if (activeLayer === 'ambas') return true;
        return tipo === activeLayer || tipo === 'caseta' || tipo === 'poi';
    };

    const filtrarCapa = (
        feature: Feature<Geometry, MapFeatureProperties>,
    ): boolean => esTipoVisible(feature.properties?.tipo);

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

    // Abrir un popup controlado para evitar que se cierre al remount del GeoJSON tras alternar el estado
    const onEachFeature = (
        feature: Feature<Geometry, MapFeatureProperties>,
        layer: Layer,
    ): void => {
        if (!feature.properties) return;
        const properties = feature.properties;

        layer.on('click', (e: LeafletMouseEvent) => {
            L.DomEvent.stopPropagation(e);
            const latlng: LatLngTuple =
                layer instanceof L.CircleMarker
                    ? [layer.getLatLng().lat, layer.getLatLng().lng]
                    : [e.latlng.lat, e.latlng.lng];
            setPopupSeleccionado({ feature: properties, latlng });
        });
    };

    const popupVisible = popupSeleccionado !== null && esTipoVisible(popupSeleccionado.feature.tipo);
    const popupProps = popupSeleccionado?.feature;
    const popupTitulo = popupProps
        ? popupProps.nombre !== undefined && popupProps.nombre !== '' && popupProps.nombre !== 0
            ? String(popupProps.nombre)
            : popupProps.id
        : '';
    const popupEsCaseta = popupProps?.tipo === 'caseta';
    const popupEsVialidad = popupProps?.tipo === 'ciclovia' || popupProps?.tipo === 'peatonal';
    const popupEsAlternable = popupEsCaseta || popupEsVialidad;
    const popupCerrada = popupProps
        ? popupEsCaseta
            ? casetasActivasCerradas.includes(popupProps.id)
            : popupEsVialidad
              ? vialidadesActivasCerradas.includes(popupProps.id)
              : false
        : false;

    const manejarTogglePopup = (): void => {
        if (!popupProps) return;
        if (popupEsCaseta) {
            toggleCaseta(popupProps.id);
        } else if (popupEsVialidad) {
            toggleVialidad(popupProps.id);
        }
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

                {popupVisible && popupSeleccionado && (
                    <Popup
                        key={`${popupSeleccionado.feature.id}-${popupSeleccionado.latlng[0]}-${popupSeleccionado.latlng[1]}`}
                        position={popupSeleccionado.latlng}
                        eventHandlers={{
                            remove: () => {
                                setPopupSeleccionado((actual) =>
                                    actual === popupSeleccionado ? null : actual,
                                );
                            },
                        }}
                    >
                        <div className="min-w-[160px] text-xs leading-relaxed text-slate-800">
                            <strong className="block text-sm font-semibold text-slate-900">
                                {popupTitulo}
                            </strong>
                            <div>Tipo: {popupSeleccionado.feature.tipo}</div>
                            <div>Estado: {popupCerrada ? 'Cerrada' : 'Disponible'}</div>
                            {popupEsAlternable && (
                                <label className="mt-2 flex cursor-pointer items-center gap-2 border-t border-slate-200 pt-1.5 select-none">
                                    <input
                                        type="checkbox"
                                        checked={!popupCerrada}
                                        onChange={manejarTogglePopup}
                                        className={`h-4 w-4 cursor-pointer ${
                                            popupEsCaseta ? 'accent-blue-600' : 'accent-emerald-600'
                                        }`}
                                    />
                                    <span className="font-medium text-slate-700">
                                        Disponible
                                    </span>
                                </label>
                            )}
                        </div>
                    </Popup>
                )}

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
