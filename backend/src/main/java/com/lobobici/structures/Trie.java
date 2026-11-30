package com.lobobici.structures;

import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;
import jakarta.annotation.PostConstruct;
import org.springframework.stereotype.Component;

import java.io.InputStream;
import java.text.Normalizer;
import java.util.*;

@Component
public class Trie {

    private static class NodoTrie {
        Map<Character, NodoTrie> hijos = new HashMap<>();
        List<Poi> pois = new ArrayList<>();
    }

    private final NodoTrie raiz = new NodoTrie();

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
        for (JsonNode f : root.path("features")) {
            JsonNode geom = f.path("geometry");
            JsonNode props = f.path("properties");

            if (!"Point".equals(geom.path("type").asText()))
                continue;
            if (!"poi".equals(props.path("tipo").asText()))
                continue;

            String id = props.path("id").asText("").trim();
            String nombre = props.path("nombre").asText("").trim();

            // Soporta tanto "siglas" como "Siglas" en el GeoJSON
            String siglas = props.has("siglas")
                    ? props.path("siglas").asText("").trim()
                    : props.path("Siglas").asText("").trim();

            if (id.isEmpty() || (nombre.isEmpty() && siglas.isEmpty()))
                continue;

            // GeoJSON usa [lng, lat] -> invertimos a [lat, lng] para Leaflet
            JsonNode coordsNode = geom.path("coordinates");
            double lng = coordsNode.get(0).asDouble();
            double lat = coordsNode.get(1).asDouble();

            Poi poi = new Poi(id, nombre, siglas.isEmpty() ? null : siglas, new double[] { lat, lng });

            // 1. Indexar por siglas (ej. "fcc", "dgae")
            if (!siglas.isEmpty()) {
                insertar(siglas, poi);
            }

            // 2. Indexar por nombre completo y por cada palabra significativa
            if (!nombre.isEmpty()) {
                insertar(nombre, poi);
                for (String palabra : normalizar(nombre).split("\\s+")) {
                    if (palabra.length() >= 3) {
                        insertar(palabra, poi);
                    }
                }
            }
        }
    }

    public void insertar(String clave, Poi poi) {
        String limpia = normalizar(clave);
        if (limpia.isEmpty())
            return;

        NodoTrie actual = raiz;
        for (char c : limpia.toCharArray()) {
            actual = actual.hijos.computeIfAbsent(c, k -> new NodoTrie());
        }
        actual.pois.add(poi);
    }

    public List<Poi> buscarPorPrefijo(String prefijo, int limite) {
        String limpio = normalizar(prefijo);
        if (limpio.isEmpty())
            return List.of();

        // Navegar hasta el nodo final del prefijo en O(L)
        NodoTrie actual = raiz;
        for (char c : limpio.toCharArray()) {
            actual = actual.hijos.get(c);
            if (actual == null)
                return List.of();
        }

        // Recolectar POIs del subárbol sin duplicados (manteniendo orden)
        Map<String, Poi> resultados = new LinkedHashMap<>();
        recolectar(actual, resultados, limite);
        return new ArrayList<>(resultados.values());
    }

    private void recolectar(NodoTrie nodo, Map<String, Poi> resultados, int limite) {
        if (resultados.size() >= limite)
            return;

        for (Poi poi : nodo.pois) {
            resultados.putIfAbsent(poi.id(), poi);
            if (resultados.size() >= limite)
                return;
        }

        for (NodoTrie hijo : nodo.hijos.values()) {
            recolectar(hijo, resultados, limite);
            if (resultados.size() >= limite)
                return;
        }
    }

    // Quita acentos/diacríticos y pasa a minúsculas: "Computación" -> "computacion"
    private String normalizar(String texto) {
        if (texto == null)
            return "";
        String sinAcentos = Normalizer.normalize(texto, Normalizer.Form.NFD)
                .replaceAll("\\p{InCombiningDiacriticalMarks}+", "");
        return sinAcentos.toLowerCase(Locale.ROOT).trim();
    }
}