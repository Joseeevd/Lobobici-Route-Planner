package com.lobobici.structures;

public record Arista(
    String destino,
    double distanciaM,
    double tiempoS,
    String viaId,
    String casetaId
) {}