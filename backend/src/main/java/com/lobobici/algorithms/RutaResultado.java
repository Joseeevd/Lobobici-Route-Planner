package com.lobobici.algorithms;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;

public record RutaResultado(
    List<double[]> ruta,
    @JsonProperty("distancia_m") double distanciaM,
    @JsonProperty("tiempo_min") double tiempoMin,
    @JsonProperty("nodos_visitados") int nodosVisitados,
    List<double[]> explorados
) {}