package com.lobobici.algorithms;

import com.lobobici.structures.*;
import java.util.*;

public class Dijkstra {
    public static RutaResultado calcular(
            Grafo grafo, String origenId, String destinoId,
            Set<String> casetasCerradas, Set<String> vialidadesCerradas) {
        MinHeap cola = new MinHeap();
        cola.insertar(0.0, origenId);

        Map<String, Double> tiempos = new HashMap<>();
        Map<String, Double> distancias = new HashMap<>();
        Map<String, String> padres = new HashMap<>();
        Set<String> visitados = new HashSet<>();
        List<double[]> explorados = new ArrayList<>();

        tiempos.put(origenId, 0.0);
        distancias.put(origenId, 0.0);
        padres.put(origenId, null);

        while (!cola.estaVacia()) {
            MinHeap.Entrada actual = cola.extraerMinimo();
            String u = actual.nodoId();

            if (!visitados.add(u))
                continue;

            Nodo nodoU = grafo.getNodo(u);
            explorados.add(new double[] { nodoU.lat(), nodoU.lng() });

            if (u.equals(destinoId))
                break;

            for (Arista a : grafo.getVecinos(u)) {
                if (estaBloqueada(a, casetasCerradas, vialidadesCerradas))
                    continue;
                String v = a.destino();
                if (visitados.contains(v))
                    continue;

                double nuevoTiempo = actual.prioridad() + a.tiempoS();
                if (nuevoTiempo < tiempos.getOrDefault(v, Double.POSITIVE_INFINITY)) {
                    tiempos.put(v, nuevoTiempo);
                    distancias.put(v, distancias.get(u) + a.distanciaM());
                    padres.put(v, u);
                    cola.insertar(nuevoTiempo, v);
                }
            }
        }
        return reconstruir(grafo, padres, origenId, destinoId,
                tiempos.getOrDefault(destinoId, 0.0),
                distancias.getOrDefault(destinoId, 0.0),
                explorados);
    }

    static boolean estaBloqueada(Arista a, Set<String> casetasOff, Set<String> viasOff) {
        return (a.viaId() != null && viasOff.contains(a.viaId()))
                || (a.casetaId() != null && casetasOff.contains(a.casetaId()));
    }

    static RutaResultado reconstruir(
            Grafo grafo, Map<String, String> padres, String origenId, String destinoId,
            double tiempoS, double distM, List<double[]> explorados) {
        if (!padres.containsKey(destinoId) && !origenId.equals(destinoId)) {
            return new RutaResultado(List.of(), 0, 0, explorados.size(), explorados);
        }
        List<double[]> ruta = new ArrayList<>();
        for (String actual = destinoId; actual != null; actual = padres.get(actual)) {
            Nodo n = grafo.getNodo(actual);
            ruta.add(new double[] { n.lat(), n.lng() });
        }
        Collections.reverse(ruta);

        double distRedondeada = Math.round(distM * 10.0) / 10.0;
        double tiempoMin = Math.round((tiempoS / 60.0) * 100.0) / 100.0;
        return new RutaResultado(ruta, distRedondeada, tiempoMin, explorados.size(), explorados);
    }
}