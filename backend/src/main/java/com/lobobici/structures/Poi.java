package com.lobobici.structures;

// POI -> Point of Interest (punto de interés)

public record Poi(
        String id,
        String nombre,
        String siglas,
        double[] coords // [lat, lng] listo para Leaflet
) {
}