package com.lobobici.structures;

import java.util.ArrayList;
import java.util.List;
import java.util.NoSuchElementException;

public class MinHeap {
    public record Entrada(double prioridad, String nodoId) {
    }

    private final List<Entrada> datos = new ArrayList<>();

    public boolean estaVacia() {
        return datos.isEmpty();
    }

    public void insertar(double prioridad, String nodoId) {
        datos.add(new Entrada(prioridad, nodoId));
        flotar(datos.size() - 1);
    }

    public Entrada extraerMinimo() {
        if (estaVacia()) {
            throw new NoSuchElementException("El MinHeap está vacío");
        }
        Entrada minimo = datos.get(0);
        Entrada ultimo = datos.remove(datos.size() - 1);
        if (!datos.isEmpty()) {
            datos.set(0, ultimo);
            hundir(0);
        }
        return minimo;
    }

    private void flotar(int idx) {
        while (idx > 0) {
            int padre = (idx - 1) / 2;
            if (datos.get(idx).prioridad() < datos.get(padre).prioridad()) {
                intercambiar(idx, padre);
                idx = padre;
            } else {
                break;
            }
        }
    }

    private void hundir(int idx) {
        int n = datos.size();
        while (true) {
            int izq = 2 * idx + 1;
            int der = 2 * idx + 2;
            int menor = idx;

            if (izq < n && datos.get(izq).prioridad() < datos.get(menor).prioridad())
                menor = izq;
            if (der < n && datos.get(der).prioridad() < datos.get(menor).prioridad())
                menor = der;

            if (menor != idx) {
                intercambiar(idx, menor);
                idx = menor;
            } else {
                break;
            }
        }
    }

    private void intercambiar(int i, int j) {
        Entrada temp = datos.get(i);
        datos.set(i, datos.get(j));
        datos.set(j, temp);
    }
}