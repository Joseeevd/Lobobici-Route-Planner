package com.lobobici.structures;

import com.lobobici.algorithms.Haversine;
import jakarta.annotation.PostConstruct;
import org.springframework.stereotype.Component;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.io.InputStream;
import java.util.*;

@Component
public class Grafo {
    private static final double VELOCIDAD_PEATONAL_MS = 5.0 / 3.6;
    private static final double VELOCIDAD_CONGESTION_MS = 3.5 / 3.6;
    private static final double VELOCIDAD_CICLOVIA_MS = 15.0 / 3.6;
    private static final double TIEMPO_TRANSICION_CASETA_S = 45.0;
    private static final double TOLERANCIA_FUSION_M = 5.0;

    private final Map<String, Nodo> nodos = new HashMap<>();
    private final Map<String, List<Arista>> adyacencia = new HashMap<>();
    private final Map<String, List<String>> nodosPorCapa = Map.of(
            "peatonal", new ArrayList<>(),
            "ciclovia", new ArrayList<>());

    @PostConstruct
    public void inicializarDesdeRecursos() throws Exception {
        ObjectMapper mapper = new ObjectMapper();
        try (InputStream is = getClass().getResourceAsStream("/cu_mapa.geojson")) {
            if (is == null)
                throw new IllegalStateException("No se encontró /cu_mapa.geojson");
            cargarDesdeGeoJson(mapper.readTree(is));
        }
    }

    public void cargarDesdeGeoJson(JsonNode root) {
        JsonNode features = root.path("features");
        List<JsonNode> casetas = new ArrayList<>();

        // Pasada 1: Ciclovías y andadores peatonales
        for (JsonNode f : features) {
            JsonNode geom = f.path("geometry");
            JsonNode props = f.path("properties");
            String geomType = geom.path("type").asText();
            String tipo = props.path("tipo").asText();

            if ("LineString".equals(geomType) && ("peatonal".equals(tipo) || "ciclovia".equals(tipo))) {
                JsonNode coords = geom.path("coordinates");
                String viaId = props.path("id").asText(null);
                boolean dobleSentido = props.path("doble_sentido").asBoolean(true);

                double velocidad = "ciclovia".equals(tipo)
                        ? VELOCIDAD_CICLOVIA_MS
                        : ("alta".equals(props.path("congestion").asText()) ? VELOCIDAD_CONGESTION_MS
                                : VELOCIDAD_PEATONAL_MS);

                for (int i = 0; i < coords.size() - 1; i++) {
                    // GeoJSON usa [lng, lat] -> invertimos a (lat, lng)
                    double lng1 = coords.get(i).get(0).asDouble();
                    double lat1 = coords.get(i).get(1).asDouble();
                    double lng2 = coords.get(i + 1).get(0).asDouble();
                    double lat2 = coords.get(i + 1).get(1).asDouble();

                    String u = obtenerOCrearNodo(lat1, lng1, tipo);
                    String v = obtenerOCrearNodo(lat2, lng2, tipo);

                    Nodo nu = nodos.get(u), nv = nodos.get(v);
                    double dist = Haversine.distanciaMetros(nu.lat(), nu.lng(), nv.lat(), nv.lng());
                    double tiempo = dist / velocidad;

                    agregarArista(u, v, dist, tiempo, viaId, null);
                    if (dobleSentido) {
                        agregarArista(v, u, dist, tiempo, viaId, null);
                    }
                }
            } else if ("Point".equals(geomType) && "caseta".equals(tipo)) {
                casetas.add(f);
            }
        }

        // Pasada 2: Nodos de transición en casetas Lobobici
        for (JsonNode caseta : casetas) {
            String casetaId = caseta.path("properties").path("id").asText(null);
            JsonNode coords = caseta.path("geometry").path("coordinates");
            double lng = coords.get(0).asDouble();
            double lat = coords.get(1).asDouble();

            if (nodosPorCapa.get("peatonal").isEmpty() || nodosPorCapa.get("ciclovia").isEmpty())
                continue;

            String nPeaton = nodoMasCercano(lat, lng, "peatonal");
            String nBici = nodoMasCercano(lat, lng, "ciclovia");

            Nodo p = nodos.get(nPeaton), c = nodos.get(nBici);
            double distEnlace = Haversine.distanciaMetros(p.lat(), p.lng(), c.lat(), c.lng());
            double tiempoEnlace = TIEMPO_TRANSICION_CASETA_S + (distEnlace / VELOCIDAD_PEATONAL_MS);

            agregarArista(nPeaton, nBici, distEnlace, tiempoEnlace, null, casetaId);
            agregarArista(nBici, nPeaton, distEnlace, tiempoEnlace, null, casetaId);
        }
    }

    private String obtenerOCrearNodo(double lat, double lng, String capa) {
        List<String> listaCapa = nodosPorCapa.get(capa);
        for (String nid : listaCapa) {
            Nodo n = nodos.get(nid);
            if (Haversine.distanciaMetros(lat, lng, n.lat(), n.lng()) <= TOLERANCIA_FUSION_M) {
                return nid;
            }
        }
        String nuevoId = capa.charAt(0) + "_" + listaCapa.size();
        nodos.put(nuevoId, new Nodo(nuevoId, lat, lng, capa));
        listaCapa.add(nuevoId);
        adyacencia.putIfAbsent(nuevoId, new ArrayList<>());
        return nuevoId;
    }

    private void agregarArista(String u, String v, double dist, double tiempo, String viaId, String casetaId) {
        if (u.equals(v))
            return;
        adyacencia.computeIfAbsent(u, k -> new ArrayList<>())
                .add(new Arista(v, dist, tiempo, viaId, casetaId));
    }

    public String nodoMasCercano(double lat, double lng, String capa) {
        String mejorId = null;
        double menorDist = Double.POSITIVE_INFINITY;
        for (String nid : nodosPorCapa.getOrDefault(capa, List.of())) {
            Nodo n = nodos.get(nid);
            double d = Haversine.distanciaMetros(lat, lng, n.lat(), n.lng());
            if (d < menorDist) {
                menorDist = d;
                mejorId = nid;
            }
        }
        return mejorId;
    }

    public Nodo getNodo(String id) {
        return nodos.get(id);
    }

    public List<Arista> getVecinos(String id) {
        return adyacencia.getOrDefault(id, List.of());
    }

    public List<String> getNodosPorCapa(String capa) {
        return Collections.unmodifiableList(nodosPorCapa.getOrDefault(capa, List.of()));
    }

}