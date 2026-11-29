package com.lobobici.algorithms;

public final class Haversine {
    public static final double RADIO_TIERRA_M = 6371000.0;
    public static final double VELOCIDAD_MAX_BICI_MS = 15.0 / 3.6;

    public static double distanciaMetros(double lat1, double lng1, double lat2, double lng2) {
        double phi1 = Math.toRadians(lat1);
        double phi2 = Math.toRadians(lat2);
        double dPhi = Math.toRadians(lat2 - lat1);
        double dLambda = Math.toRadians(lng2 - lng1);

        double a = Math.pow(Math.sin(dPhi / 2), 2)
                 + Math.cos(phi1) * Math.cos(phi2) * Math.pow(Math.sin(dLambda / 2), 2);
        return 2 * RADIO_TIERRA_M * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    }
}