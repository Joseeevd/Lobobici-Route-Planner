package com.lobobici.api;

import com.lobobici.algorithms.*;
import com.lobobici.structures.Grafo;
import com.lobobici.structures.Poi;
import com.lobobici.structures.Trie;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api")
public class RutaController {
    private final Grafo grafo;
    private final Trie trie;

    public RutaController(Grafo grafo, Trie trie) {
        this.grafo = grafo;
        this.trie = trie;
    }

    @GetMapping("/health")
    public String health() {
        return "OK";
    }

    @GetMapping("/buscar-poi")
    public List<Poi> buscarPoi(@RequestParam(defaultValue = "") String prefijo) {
        return trie.buscarPorPrefijo(prefijo, 8);
    }

    @PostMapping("/calcular-ruta")
    public RutaResultado calcularRuta(@RequestBody RutaRequest req) {
        String origenId = grafo.nodoMasCercano(req.origen()[0], req.origen()[1], "peatonal");
        String destinoId = grafo.nodoMasCercano(req.destino()[0], req.destino()[1], "peatonal");

        Set<String> casetasOff = req.casetasCerradas() != null ? new HashSet<>(req.casetasCerradas()) : Set.of();
        Set<String> viasOff = req.vialidadesCerradas() != null ? new HashSet<>(req.vialidadesCerradas()) : Set.of();

        if ("dijkstra".equalsIgnoreCase(req.algoritmo())) {
            return Dijkstra.calcular(grafo, origenId, destinoId, casetasOff, viasOff);
        }
        return AStar.calcular(grafo, origenId, destinoId, casetasOff, viasOff);
    }
}