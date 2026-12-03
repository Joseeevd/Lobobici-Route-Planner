package com.lobobici.algorithms;

import com.lobobici.structures.*;
import java.util.*;

public class AStar {
    private static double heuristicaTiempoS(Grafo grafo, String nodoId, String destinoId) {
        Nodo n1 = grafo.getNodo(nodoId);
        Nodo n2 = grafo.getNodo(destinoId);
        return Haversine.distanciaMetros(n1.lat(), n1.lng(), n2.lat(), n2.lng())
                / Haversine.VELOCIDAD_MAX_BICI_MS;
    }

    public static RutaResultado calcular(
            Grafo grafo, String origenId, String destinoId,
            Set<String> casetasCerradas, Set<String> vialidadesCerradas) {
        MinHeap cola = new MinHeap();
        cola.insertar(heuristicaTiempoS(grafo, origenId, destinoId), origenId);

        Map<String, Double> gTiempos = new HashMap<>();
        Map<String, Double> distancias = new HashMap<>();
        Map<String, String> padres = new HashMap<>();
        Set<String> visitados = new HashSet<>();
        List<double[]> explorados = new ArrayList<>();

        gTiempos.put(origenId, 0.0);
        distancias.put(origenId, 0.0);
        padres.put(origenId, null);

        while (!cola.estaVacia()) {
            String u = cola.extraerMinimo().nodoId();
            if (!visitados.add(u))
                continue;

            Nodo nodoU = grafo.getNodo(u);
            explorados.add(new double[] { nodoU.lat(), nodoU.lng() });

            if (u.equals(destinoId))
                break;

            for (Arista a : grafo.getVecinos(u)) {
                if (Dijkstra.estaBloqueada(a, casetasCerradas, vialidadesCerradas))
                    continue;
                String v = a.destino();
                if (visitados.contains(v))
                    continue;

                double gTentativo = gTiempos.get(u) + a.tiempoS();
                if (gTentativo < gTiempos.getOrDefault(v, Double.POSITIVE_INFINITY)) {
                    gTiempos.put(v, gTentativo);
                    distancias.put(v, distancias.get(u) + a.distanciaM());
                    padres.put(v, u);

                    double fScore = gTentativo + heuristicaTiempoS(grafo, v, destinoId);
                    cola.insertar(fScore, v);
                }
            }
        }
        return Dijkstra.reconstruir(grafo, padres, origenId, destinoId,
                gTiempos.getOrDefault(destinoId, 0.0),
                distancias.getOrDefault(destinoId, 0.0),
                explorados);
    }
}