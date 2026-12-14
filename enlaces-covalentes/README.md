# Enlaces covalentes · Estructuras de Lewis

App de estudio de química sobre enlace covalente y estructuras de Lewis. Sigue el procedimiento de clase: sumar electrones de valencia, átomo central, octetos, carga formal (C.F), enlaces múltiples y regla del octeto.

- **Inicio**: una estructura que se arma sola (de enlaces sencillos a la estructura final), progreso por tema y "para repasar" con las moléculas que más fallas.
- **Teoría**: lo básico (electrones de valencia, símbolos de Lewis, cuántos enlaces forma cada átomo, electronegatividad vista en la tabla según la cercanía al F), los 6 pasos, enlace sencillo y múltiple, iones poliatómicos, carga formal, resonancia, excepciones al octeto, formas (RPECV) y errores comunes.
- **Tarjetas**: 3 mazos (conceptos, enlaces que forma cada átomo, formas RPECV), en ambas direcciones o mezcladas, con lista para repasar.
- **Práctica**: cada molécula se resuelve paso a paso tocando: total de e⁻ (teclado de números), átomo central, armar la estructura (tocar enlaces y átomos), cargas formales y si cumple el octeto. Cada paso se corrige con explicación. Por tema, de mis hojas, nuevas o mezcladas (un tercio de mis hojas). Repetir las que fallé.
- **Resolver**: escoge una molécula de la guía, la Práctica #2, el libro o más, o escribe una fórmula con el teclado (tipo AXₙ, como SO₂, PCl₄⁺, HNO₃). Sale el procedimiento completo paso a paso.
- **Formas 3D**: modelos de barras y esferas que se giran con el dedo, con los pares solitarios del central, la forma, el ángulo y un quiz.
- **Fondo**: átomos con sus electrones de valencia que se enlazan compartiendo pares. Tocar un átomo lo enlaza con el más cercano; tocar el fondo crea uno nuevo. Se apaga con el botón "Fondo". Abre en modo oscuro; el botón cambia a claro.

## Ejercicios incluidos
- Guía de estudio (Prof. Dayanara De Gracia): CCl₄, PCl₃, SnI₄, SeBr₂, NH₃, O₂, N₂, CO₂, HCN, NH₂⁻, ion clorito, NO₂, BF₃ y PCl₅.
- Práctica #2 (libro, páginas 276, 279 y 304): 10.1, 10.2, 10.5–10.8, 10.11, 10.12 y 10.73–10.78.
- Problemas adicionales del libro: 10.87–10.90.
- Unas 50 moléculas más para practicar.

## Criterio con octeto expandido
Cuando el átomo central es del periodo 3 en adelante (S, P, Cl, Br, I) y tiene carga formal, la estructura final es la de **C.F más pequeñas** (con enlaces dobles extra, como en IO₃⁻). La que cumple el octeto también se muestra y la práctica acepta las dos. Se cambia con `CF_MINIMA` en `src/engine.js`.

## Estructura
- `src/engine.js`: datos de los elementos, banco de moléculas y solucionador (electrones, central, estructura inicial, búsqueda de octetos, carga formal, resonancia, excepciones y forma RPECV).
- `src/fx.js`: fondo animado.
- `src/app.js`: vistas, dibujo de las estructuras (SVG), práctica y modelos 3D.
- `src/shell.html`: estilos y estructura.
- `build.py`: junta todo en `index.html` (la página que publica Vercel).
- `preguntas-ebullo.txt`: 135 preguntas y respuestas para Ebullo en el portal escolar (se pegan en Admin → lección → Preguntas → pegar en bloque).
- `pruebas/verificar.js`: resuelve todas las moléculas y compara los totales de electrones con la clave.
- `pruebas/generar-ebullo.js`: genera y revisa `preguntas-ebullo.txt`.

## Compilar y probar
```bash
python3 build.py
node pruebas/verificar.js
node pruebas/generar-ebullo.js
```
