package com.lobobici;

import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;
import com.lobobici.algorithms.Haversine;
import com.lobobici.structures.Arista;
import com.lobobici.structures.Grafo;
import com.lobobici.structures.Nodo;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;

import java.io.InputStream;
import java.util.*;

import static org.junit.jupiter.api.Assertions.*;

class MapaConectividadTest {

    // Distancia máxima aceptable (en metros) entre un POI/caseta y su red más
    // cercana
    private static final double DISTANCIA_MAX_ENLACE_M = 45.0;

    private static JsonNode geoJsonRoot;
    private static Grafo grafo;

    @BeforeAll
    static void cargarMapa() throws Exception {
        ObjectMapper mapper = new ObjectMapper();
        try (InputStream is = MapaConectividadTest.class.getResourceAsStream("/cu_mapa.geojson")) {
            assertNotNull(is, "No se encontró /cu_mapa.geojson en src/main/resources/");
            geoJsonRoot = mapper.readTree(is);
        }
        grafo = new Grafo();
        grafo.cargarDesdeGeoJson(geoJsonRoot);
    }

    @Test
    void verificarPropiedadesYIdsUnicos() {
        Set<String> idsVistos = new HashSet<>();
        List<String> errores = new ArrayList<>();
        int indice = 0;

        for (JsonNode f : geoJsonRoot.path("features")) {
            JsonNode props = f.path("properties");
            String id = props.path("id").asText("").trim();
            String tipo = props.path("tipo").asText("").trim();

            if (id.isEmpty()) {
                errores.add("Feature #" + indice + " (tipo=" + tipo + ") no tiene 'id'");
            } else if (!idsVistos.add(id)) {
                errores.add("ID duplicado encontrado: '" + id + "'");
            }

            if (tipo.isEmpty()) {
                errores.add("Feature #" + indice + " (id=" + id + ") no tiene 'tipo'");
            }
            indice++;
        }

        assertTrue(errores.isEmpty(), "Errores en propiedades del GeoJSON:\n - " + String.join("\n - ", errores));
    }

    @Test
    void verificarRedPeatonalSinIslas() {
        List<List<String>> componentes = encontrarComponentesPorCapa("peatonal");

        System.out.println("Nodos peatonales totales: " + grafo.getNodosPorCapa("peatonal").size());
        System.out.println("Componentes conexas (islas) en capa peatonal: " + componentes.size());

        if (componentes.size() > 1) {
            StringBuilder detalle = new StringBuilder("Se encontraron islas desconectadas en la red peatonal:\n");
            for (int i = 0; i < componentes.size(); i++) {
                List<String> comp = componentes.get(i);
                Nodo muestra = grafo.getNodo(comp.get(0));
                detalle.append(String.format(
                        " - Isla %d: %d nodos (ejemplo en [lat=%.6f, lng=%.6f], nodo=%s)%n",
                        i + 1, comp.size(), muestra.lat(), muestra.lng(), muestra.id()));
            }
            fail(detalle.toString());
        }
    }

    @Test
    void verificarRedCicloviasSinIslas() {
        List<List<String>> componentes = encontrarComponentesPorCapa("ciclovia");

        System.out.println("Nodos ciclovia totales: " + grafo.getNodosPorCapa("ciclovia").size());
        System.out.println("Componentes conexas en capa ciclovia: " + componentes.size());

        if (componentes.size() > 1) {
            StringBuilder detalle = new StringBuilder("Hay tramos de ciclovía desconectados entre sí:\n");
            for (int i = 0; i < componentes.size(); i++) {
                List<String> comp = componentes.get(i);
                Nodo muestra = grafo.getNodo(comp.get(0));
                detalle.append(String.format(
                        " - Tramo %d: %d nodos (ejemplo en [lat=%.6f, lng=%.6f], nodo=%s)%n",
                        i + 1, comp.size(), muestra.lat(), muestra.lng(), muestra.id()));
            }
            fail(detalle.toString());
        }
    }

    @Test
    void verificarCercaniaDePoisYCasetas() {
        List<String> alertas = new ArrayList<>();

        for (JsonNode f : geoJsonRoot.path("features")) {
            if (!"Point".equals(f.path("geometry").path("type").asText()))
                continue;

            JsonNode props = f.path("properties");
            String tipo = props.path("tipo").asText();
            String id = props.path("id").asText("sin_id");
            String nombre = props.path("nombre").asText(id);

            JsonNode coords = f.path("geometry").path("coordinates");
            double lng = coords.get(0).asDouble();
            double lat = coords.get(1).asDouble();

            if ("poi".equals(tipo) || "caseta".equals(tipo)) {
                String nPeatonId = grafo.nodoMasCercano(lat, lng, "peatonal");
                Nodo nPeaton = grafo.getNodo(nPeatonId);
                double distPeaton = Haversine.distanciaMetros(lat, lng, nPeaton.lat(), nPeaton.lng());

                if (distPeaton > DISTANCIA_MAX_ENLACE_M) {
                    alertas.add(String.format(
                            "[%s] '%s' (%s) está a %.1f m del andador peatonal más cercano (máx %.0f m)",
                            tipo.toUpperCase(), nombre, id, distPeaton, DISTANCIA_MAX_ENLACE_M));
                }
            }

            if ("caseta".equals(tipo)) {
                String nBiciId = grafo.nodoMasCercano(lat, lng, "ciclovia");
                Nodo nBici = grafo.getNodo(nBiciId);
                double distBici = Haversine.distanciaMetros(lat, lng, nBici.lat(), nBici.lng());

                if (distBici > DISTANCIA_MAX_ENLACE_M) {
                    alertas.add(String.format(
                            "[CASETA] '%s' (%s) está a %.1f m de la ciclovía más cercana (máx %.0f m)",
                            nombre, id, distBici, DISTANCIA_MAX_ENLACE_M));
                }
            }
        }

        assertTrue(alertas.isEmpty(), "POIs o casetas demasiado lejos de la red:\n - " + String.join("\n - ", alertas));
    }

    // BFS para encontrar componentes conexas dentro de una sola capa (ignora
    // aristas de transición)
    private List<List<String>> encontrarComponentesPorCapa(String capa) {
        Set<String> visitados = new HashSet<>();
        List<List<String>> componentes = new ArrayList<>();

        for (String inicio : grafo.getNodosPorCapa(capa)) {
            if (visitados.contains(inicio))
                continue;

            List<String> componente = new ArrayList<>();
            Queue<String> cola = new ArrayDeque<>();
            visitados.add(inicio);
            cola.add(inicio);

            while (!cola.isEmpty()) {
                String u = cola.poll();
                componente.add(u);

                for (Arista a : grafo.getVecinos(u)) {
                    // Solo seguimos aristas que permanecen en la misma capa
                    Nodo vecino = grafo.getNodo(a.destino());
                    if (capa.equals(vecino.capa()) && visitados.add(a.destino())) {
                        cola.add(a.destino());
                    }
                }
            }
            componentes.add(componente);
        }

        // Ordena de mayor a menor para que la red principal salga primero y las islas
        // pequeñas después
        componentes.sort((a, b) -> Integer.compare(b.size(), a.size()));
        return componentes;
    }
}