# Lineamientos del proyecto (Lobobici Route Planner)

## Reglas generales para IAs
- La interfaz es **mobile-first**: se diseña primero para celular y luego se adapta a pantallas grandes.
- Referencia visual: la interfaz de Google Maps, con **dos** barras de búsqueda (origen y destino), mapa a pantalla completa, botones flotantes de Capas y Configuración, y un botón grande "Calcular ruta" abajo.
- Tailwind v4: los tokens de color y tipografía están en `frontend/lobobici_route_planner/src/index.css` (`@theme`). Úsalos (`bg-buap-azul`, `text-buap-marino`, `font-titulo`) en lugar de colores sueltos.
- Los cambios de diseño solo tocan `frontend/**`. No modificar `backend/**` salvo que se pida.

---

# BUAP Maps - Design System & UI Tokens

Resumen técnico del Manual de Identidad Gráfica BUAP adaptado para el desarrollo de la interfaz web/móvil de la aplicación de mapas.

## 1. Paleta de Colores Institucionales

### Primarios (Identidad y UI base)
* **Azul Institucional Primario (Pantone 306 C):** `#09B5E2`
  * *RGB:* `(9, 181, 226)`
  * *Uso en UI:* Acentos, botones de acción principal (CTA), rutas activas, estados seleccionados.
* **Azul Oscuro / Fondo Institucional (Pantone 302 C):** `#122E48`
  * *RGB:* `(18, 46, 72)`
  * *Uso en UI:* Barras de navegación (Navbar), encabezados, texto sobre fondos claros, contenedores contrastantes.
* **Blanco (000 C White):** `#FFFFFF`
  * *Uso en UI:* Superficies de tarjetas (cards), modales, texto sobre azul oscuro.
* **Negro (Black 6 C):** `#000000`
  * *Uso en UI:* Textos oscuros de alto contraste.

## 2. Colores Complementarios por Área (Ideal para Pins, Filtros y Capas del Mapa)

El manual establece códigos de color por división académica. En el clon de Maps, estos colores deben identificar las categorías de los edificios, facultades y marcadores:

| Área de Conocimiento | Código HEX | RGB | Ejemplo de Facultad / Edificio |
| :--- | :--- | :--- | :--- |
| **Ingeniería y Ciencias Exactas** | `#ED6C2A` | `(237, 108, 42)` | FCFM, Computación (FCC), Ingeniería (FIQ/FIE) |
| **Ciencias Naturales y de la Salud** | `#6EB746` | `(110, 183, 70)` | Medicina, Enfermería, Estomatología, Biología |
| **Económico - Administrativas** | `#FDC62F` | `(253, 198, 47)` | Administración, Contaduría (FCA), Economía |
| **Ciencias Sociales y Humanidades** | `#E72583` | `(231, 31, 131)` | Filosofía y Letras, Derecho (FADYCS), Psicología |
| **Nivel Medio Superior (Prepas)** | `#44BABE` | `(68, 186, 190)` | Preparatorias y Bachilleratos |
| **Dependencias Administrativas** | `#B4B4B4` | `(180, 180, 180)` | DAE, Rectoría, Bibliotecas, Servicios Escolares |

> **Regla de uso de color:** Los colores de área deben usarse en pequeñas proporciones (detalles de categorías, badges, tags o bordes laterales de las tarjetas) complementando al azul institucional.

## 3. Tipografía

* **Texto principal y UI (Cuerpo, etiquetas, navegación):** `Source Sans Pro` (Google Fonts: *Source Sans 3*)
  * *Regular (400):* Párrafos, descripciones de edificios, horarios.
  * *Italic / Semibold (600):* Subtítulos, nombres de cargos o estatus.
* **Títulos y encabezados prominentes:** `Gotham`
  * *Gotham Black:* Nombres de campus o pantallas principales.
  * *Gotham Book:* Subtítulos y categorías.
  * *Fallback web sugerido (si Gotham requiere licencia):* `Montserrat`, `Inter` o `Proxima Nova`.

## 4. Señalética de Edificios (Para Tarjetas de POI / Modales)

La señalética oficial BUAP para puertas y edificios sigue una estructura rígida de 6 bloques, ideal para diseñar el modal o tarjeta informativa al hacer clic en un aula o edificio:

1. **Identificador / Logo:** Escudo o Sigla BUAP en bloque blanco lateral.
2. **Franja del Área de Conocimiento:** Barra vertical del color del área (`#ED6C2A`, `#6EB746`, etc.).
3. **Descripción del espacio:** Nombre del salón, auditorio o cubículo (ej. *Laboratorio de Redes*).
4. **Nomenclatura del espacio:** Número de aula (ej. *101*, *204*).
5. **Entidad académica:** Nombre oficial de la facultad o dependencia (ej. *Facultad de Ciencias de la Computación*).
6. **Nomenclatura del edificio:** Código del edificio (ej. *CCO1*, *ING 5*, *FCF 5*).

## 5. Reglas de Marca e Iconografía

* **Logotipo BUAP:** Solo en variantes autorizadas:
  * Blanco sobre `#09B5E2` o `#122E48`.
  * `#122E48` sobre blanco.
  * Prohibido: sombras, degradados, outlines, deformaciones de escala o cambiar la tipografía.
* **Escudo universitario:** Mantener siempre su área de protección circular; no usar como icono en tamaños menores a 22 mm en interfaces densas (en pantallas móviles pequeñas es preferible usar la sigla **BUAP** para favicons o loaders).
