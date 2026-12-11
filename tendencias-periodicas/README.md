# Tendencias periódicas

App de estudio de química sobre las tendencias de la tabla periódica (capítulo 5 y página 287 del libro).

- **Tabla**: empieza con "Todas juntas": la tabla por tipo de elemento con una flecha de color por cada tendencia, que dice hacia dónde aumenta. Luego, tabla periódica interactiva que se colorea según la tendencia elegida (electrones de valencia, radio atómico, energía de ionización, afinidad electrónica, electronegatividad y carácter metálico), con flechas de hacia dónde aumenta. Toca un elemento para ver su configuración, familia, tipo y valores, o compara dos elementos y ve quién gana en cada tendencia y por qué.
- **Teoría**: lo básico (periodo, grupo y las dos causas de todas las tendencias), cada tendencia por separado (definición, explicación sencilla, reglas, datos en barras, excepciones, ejemplos de clase para responder y cómo resolver) y al final la comparación de todas.
- **Tarjetas**: 38 tarjetas en 3 mazos (definiciones, hacia dónde aumenta, datos y excepciones), en ambas direcciones o mezcladas.
- **Práctica**: se responde tocando (elegir elemento, ordenar, aumenta/disminuye, verdadero/falso, esferas). Rondas de 8, 12 o 20 preguntas, mezcladas (un tercio del libro y de clase, el resto nuevas), solo del libro o solo nuevas. Cada respuesta trae explicación, datos y el patrón. Al lado (o abajo en el celular) hay una tabla periódica de consulta con grupos y periodos. Pista, repetir las que fallé y repaso de errores guardado en el dispositivo.
- **Fondo**: átomos de elementos reales, muy suaves, dibujados con su tamaño real, un anillo por nivel de energía y sus electrones de valencia girando. Tocar un átomo le arranca un electrón (ionización); tocar el fondo vacío hace crecer un átomo nuevo. Destello verde al acertar y rojo al fallar. Se apaga con el botón "Fondo".

- **Colores**: abre en modo oscuro; con el botón se cambia al modo claro (fondo verde menta) y se recuerda en el dispositivo.

## Ejercicios incluidos
Páginas 147–148: 5.51 a 5.74 · páginas 152–153: 5.83, 5.84, 5.99 a 5.108 y 5.113 a 5.116 · página 287: 10.23, 10.24, 10.27 y 10.28. Más los ejemplos de la PPT y de la hoja de afinidad electrónica.

## Estructura
- `src/engine.js`: datos de los elementos, reglas de las tendencias, ejercicios del libro y de clase, y generador de ejercicios.
- `src/fx.js`: fondo animado.
- `src/app.js`: vistas e interacción.
- `src/shell.html`: estilos y estructura.
- `build.py`: junta todo en `index.html` (la página que publica Vercel).
- `preguntas-ebullo.txt`: 104 preguntas y respuestas para que Ebullo responda dudas de esta lección en el portal escolar (formato P:/O:/R:, se pegan en Admin → lección → Preguntas → pegar en bloque).
- `pruebas/verificar.js`: comprueba que el motor da la respuesta de la clave en cada ejercicio y muestra ejercicios generados.

## Compilar y probar
```bash
python3 build.py
node pruebas/verificar.js
```

## Notas
- Los ejercicios se corrigen con la tendencia general, como en el libro. Donde los datos reales no la siguen (N y O, P y S en ionización) se avisa en la explicación. Los ejercicios generados solo usan pares donde la tendencia y los datos coinciden.
- Electronegatividad con los valores de un decimal del libro; radio atómico calculado y aproximado (pm).
