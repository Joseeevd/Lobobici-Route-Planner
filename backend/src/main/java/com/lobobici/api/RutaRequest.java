package com.lobobici.api;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;

public record RutaRequest(
    double[] origen,
    double[] destino,
    @JsonProperty("casetas_cerradas") List<String> casetasCerradas,
    @JsonProperty("vialidades_cerradas") List<String> vialidadesCerradas,
    String algoritmo
) {}