// Genera preguntas-ebullo.txt: preguntas de conceptos (escritas a mano) + una por cada molécula de la guía y de la práctica (salen del motor).
// Uso: node pruebas/generar-ebullo.js
const fs = require('fs'), path = require('path');
const E = require('../src/engine.js');

const C = [
  ['¿Qué es un enlace químico?', 'qué significa enlace químico; definición de enlace', 'Es la fuerza de atracción que mantiene unidos a los átomos. Hay tres tipos: iónico, covalente y metálico.'],
  ['¿Qué es un enlace covalente?', 'definición de enlace covalente; qué es compartir electrones', 'Es el enlace en el que dos átomos comparten pares de electrones. Se da entre no metales, por ejemplo en H₂O, CO₂ o CCl₄.'],
  ['¿Qué es la regla del octeto?', 'qué dice la regla del octeto; octeto; por qué 8 electrones', 'Dice que los átomos tienden a ganar, perder o compartir electrones hasta estar rodeados por ocho electrones de valencia, como los gases nobles. El H es la excepción: solo necesita 2.'],
  ['¿Qué es un octeto?', 'qué significa octeto; ocho electrones', 'Son 8 electrones de valencia alrededor de un átomo: las subcapas s y p llenas. En Lewis se ve como cuatro pares de puntos (o rayas) alrededor del átomo.'],
  ['¿Qué es una estructura de Lewis?', 'qué es un diagrama de Lewis; para qué sirve la estructura de Lewis', 'Es un dibujo de la molécula con todos sus átomos y sus electrones de valencia: los pares compartidos (enlaces) se dibujan como rayas y los no compartidos (pares solitarios) como dos puntos.'],
  ['¿Qué son los electrones de valencia?', 'qué es valencia; electrones del último nivel', 'Son los electrones del último nivel de energía del átomo. Son los que forman los enlaces. En los grupos A, el número del grupo te dice cuántos tiene: 1A = 1, 4A = 4, 7A = 7.'],
  ['¿Cómo sé cuántos electrones de valencia tiene un átomo?', 'cómo saco los electrones de valencia; electrones de valencia por grupo; cuántos tiene el oxígeno', 'Miras su grupo en la tabla periódica: grupo 1A = 1, 2A = 2, 3A = 3, 4A = 4, 5A = 5, 6A = 6, 7A = 7, 8A = 8. Ejemplos: H 1, C 4, N 5, O 6, F 7, Cl 7, S 6, P 5, B 3.'],
  ['¿Cuáles son los pasos para hacer una estructura de Lewis?', 'cómo se hace una estructura de Lewis; procedimiento de Lewis; pasos', '1. Suma los electrones de valencia (± la carga si es ion). 2. Pon el átomo central (el menos electronegativo: el más lejos del F en la tabla, nunca el H) y únelo con enlaces sencillos. 3. Completa los octetos de los átomos de afuera. 4. Pon los electrones que sobren en el central. 5. Calcula la carga formal. 6. Revisa si el central cumple el octeto; si no, forma enlaces dobles o triples.'],
  ['¿Cómo sumo los electrones de valencia de una molécula?', 'total de electrones; cómo cuento los electrones; suma de electrones de valencia', 'Multiplica los electrones de valencia de cada elemento por cuántos átomos hay (el subíndice) y suma todo. Ejemplo CCl₄: C = 4 × 1 = 4, Cl = 7 × 4 = 28, total 32 e⁻.'],
  ['¿Cómo escojo el átomo central?', 'cuál va en el centro; átomo central; quién es el central', 'El átomo central es el MENOS electronegativo (sin contar el H): el que está más lejos del flúor en la tabla periódica, o sea más a la izquierda o más abajo. Casi siempre es el que aparece una sola vez en la fórmula. En CCl₄ es el C; en NH₃ es el N; en Cl₂O es el O porque hay dos Cl.'],
  ['¿Por qué el hidrógeno nunca es el átomo central?', 'H en el centro; por qué el H va afuera', 'Porque el H solo puede formar un enlace (se llena con 2 electrones). El átomo central tiene que unirse a dos o más átomos.'],
  ['¿Qué es la electronegatividad?', 'EN; qué significa electronegativo', 'Es la capacidad de un átomo para atraer los electrones de un enlace. Aumenta hacia la derecha y hacia arriba de la tabla. El F es el más electronegativo; mientras más lejos del F esté un átomo, menos electronegativo es.'],
  ['¿Qué es un par solitario?', 'par no enlazante; par libre; par no compartido; puntos', 'Es un par de electrones que no se comparte en un enlace. Se dibuja como dos puntos junto al átomo. Por ejemplo, el O del agua tiene 2 pares solitarios.'],
  ['¿Qué es un par enlazante?', 'par compartido; qué es la raya', 'Es un par de electrones compartido entre dos átomos, o sea, un enlace. Se dibuja como una raya (–) que vale 2 electrones.'],
  ['¿Qué es un enlace sencillo?', 'enlace simple; una raya', 'Es cuando dos átomos comparten un par de electrones (2 e⁻). Se dibuja con una raya: H–Cl.'],
  ['¿Qué es un enlace doble?', 'doble enlace; dos rayas', 'Es cuando dos átomos comparten dos pares de electrones (4 e⁻). Se dibuja con dos rayas: O=C=O.'],
  ['¿Qué es un enlace triple?', 'triple enlace; tres rayas', 'Es cuando dos átomos comparten tres pares de electrones (6 e⁻). Se dibuja con tres rayas: N≡N, H–C≡N.'],
  ['¿Cuándo tengo que poner un enlace doble o triple?', 'cuándo se usa enlace múltiple; enlace múltiple; cuando no alcanzan los electrones', 'Cuando después de poner todos los electrones el átomo central no completa su octeto. Entonces mueves un par solitario de un átomo de afuera para compartirlo con el central. Si sigue faltando, mueves otro.'],
  ['¿Qué hago si los electrones no alcanzan para completar los octetos?', 'faltan electrones; no completa el octeto', 'Formas enlaces múltiples: un átomo de afuera comparte uno de sus pares solitarios con el central. Así el central gana 2 electrones sin cambiar el total.'],
  ['¿Qué hago si me sobran electrones?', 'sobran electrones; electrones de más', 'Después de completar los octetos de los átomos de afuera, los que sobran van en el átomo central, aunque quede con más de 8 (si es del periodo 3 en adelante, como P, S, Cl, I o Xe).'],
  ['¿Cómo compruebo que usé bien los electrones?', 'cómo reviso la estructura; contar electrones', 'Cuenta cada raya como 2 e⁻ y cada punto como 1 e⁻. La suma tiene que dar el total del paso 1. Ejemplo CCl₄: 4 enlaces = 8 e⁻ y 24 puntos, 8 + 24 = 32 ✓.'],
  ['¿Qué es la carga formal?', 'C.F; CF; carga formal definición', 'Es la carga que tendría un átomo en la molécula si todos los pares se compartieran por igual. C.F = e⁻ de valencia − (puntos + rayas del átomo).'],
  ['¿Cómo calculo la carga formal?', 'fórmula de la carga formal; cómo saco la C.F', 'C.F = electrones de valencia − (electrones no compartidos + número de enlaces). Cada punto cuenta 1 y cada raya cuenta 1. Ejemplo, el O con un enlace y 3 pares: 6 − (6 + 1) = 1−.'],
  ['¿Cada raya cuenta 1 o 2 en la carga formal?', 'raya en la carga formal; cómo cuento los enlaces en la C.F', 'En la carga formal cada raya cuenta 1, porque el enlace se reparte: un electrón para cada átomo. (Para revisar el octeto sí cuenta 2).'],
  ['¿Cuánto debe sumar la carga formal?', 'suma de las cargas formales; total de C.F', 'En una molécula neutra la suma de las cargas formales es 0. En un ion, la suma es igual a la carga del ion (por ejemplo 1− en NO₃⁻).'],
  ['¿Cuáles son las reglas de la carga formal?', 'reglas C.F; cuál estructura es mejor', '• En una molécula neutra suman 0. • En un ion suman la carga del ion. • Deben ser tan pequeñas como sea posible. • Las negativas deben estar en los átomos más electronegativos. • Cargas del mismo signo en átomos vecinos son poco probables.'],
  ['¿Para qué sirve la carga formal?', 'por qué se calcula la carga formal; escoger estructura', 'Para comprobar la estructura y escoger entre dos o más posibles: la mejor es la que tiene las cargas formales más pequeñas (ojalá todas 0) y las negativas en los átomos más electronegativos.'],
  ['¿Qué es un ion poliatómico?', 'ion poliatómico definición; iones de varios átomos', 'Es un grupo de átomos unidos por enlaces covalentes que en conjunto tiene carga. Ejemplos: NH₄⁺, OH⁻, NO₃⁻, CO₃²⁻, SO₄²⁻.'],
  ['¿Cómo hago la estructura de Lewis de un ion?', 'estructura de un ion; Lewis de iones; corchetes', 'Igual que una molécula, pero al sumar electrones ajustas la carga (negativo suma, positivo resta) y al final pones la estructura entre corchetes con la carga afuera, arriba a la derecha.'],
  ['Si el ion es negativo, ¿sumo o resto electrones?', 'carga negativa; ion negativo electrones; anión', 'SUMAS. Un ion negativo ganó electrones. Ejemplo OH⁻: 6 + 1 = 7, + 1 = 8 e⁻. CO₃²⁻: 4 + 18 = 22, + 2 = 24 e⁻.'],
  ['Si el ion es positivo, ¿sumo o resto electrones?', 'carga positiva; ion positivo electrones; catión', 'RESTAS. Un ion positivo perdió electrones. Ejemplo NH₄⁺: 5 + 4 = 9, − 1 = 8 e⁻. NO₂⁺: 5 + 12 = 17, − 1 = 16 e⁻.'],
  ['¿Por qué los iones van entre corchetes?', 'corchetes en Lewis; para qué los corchetes', 'Para mostrar que la carga es de todo el grupo de átomos y no de un solo átomo. La carga se escribe afuera del corchete, arriba a la derecha.'],
  ['¿Cómo se hacen las estructuras de resonancia paso a paso?', 'pasos de la resonancia; cómo dibujo la resonancia; procedimiento de resonancia', '1. Dibuja la estructura como siempre (suma los e⁻, enlaces sencillos, octetos afuera, lo que sobre al central). 2. Busca al átomo que no completa el octeto. 3. Forma un enlace doble con un par de un átomo de afuera. 4. Pregúntate si el doble podía ir con otro átomo igual: dibuja una estructura por cada lugar posible, sin mover los átomos. 5. Únelas con ↔. 6. La molécula real es una mezcla (híbrido) de todas.'],
  ['¿Puede haber resonancia en una molécula sin carga?', 'resonancia en molécula neutra; ejemplo de resonancia sin carga; ozono', 'Sí. Ejemplos: O₃ (O=O–O ↔ O–O=O), HNO₃ y ClNO₂. En esas moléculas la suma de las cargas formales es 0 y no se ponen corchetes.'],
  ['¿Cómo son los enlaces en una molécula con resonancia?', 'híbrido de resonancia; enlaces iguales; 1 y medio enlace', 'Son iguales entre sí: ni sencillos ni dobles, algo en medio. En O₃ los 2 enlaces O–O son como 1½ enlaces; en NO₃⁻ los 3 enlaces N–O son como 1⅓.'],
  ['¿Cuándo NO hay resonancia?', 'no es resonancia; cuándo no se dibuja resonancia', 'Cuando el enlace doble solo puede ir en un lugar (como en CO₂ o HCN), o cuando para cambiar la estructura tendrías que mover un átomo: eso ya sería otra molécula.'],
  ['¿Para qué se traza una raya que atraviesa el enlace al calcular la carga formal?', 'línea perpendicular en el enlace; partir el enlace a la mitad; separar los átomos', 'Para partir cada enlace a la mitad: un electrón del enlace es de cada átomo. Por eso cada raya cuenta 1 cuando calculas C.F = e⁻ de valencia − (puntos + rayas).'],
  ['¿Cómo sé cuál átomo es el menos electronegativo sin saberme los números?', 'electronegatividad en la tabla; cercanía al flúor; quién es menos electronegativo', 'Míralo en la tabla periódica: el F (arriba a la derecha) es el más electronegativo. Mientras más lejos del F esté un átomo (más a la izquierda o más abajo), menos electronegativo es. Ejemplo: en CCl₄ el C está más a la izquierda → va en el centro.'],
  ['¿Cuáles son los metaloides?', 'semimetales; elementos metaloides', 'B, Si, Ge, As, Sb, Te (y At). Están en la escalera entre los metales (a la izquierda) y los no metales (a la derecha).'],
  ['¿Cuáles elementos son no metales?', 'no metales de la tabla; elementos no metálicos', 'H, C, N, O, F, P, S, Se, Cl, Br, I y los gases nobles. Están arriba a la derecha de la tabla. Los enlaces covalentes se forman entre no metales.'],
  ['¿Qué es la resonancia?', 'estructuras de resonancia; qué significa resonancia', 'Cuando una molécula o ion se puede dibujar con más de una estructura de Lewis válida, cambiando solo dónde va el enlace múltiple (sin mover los átomos). Se unen con una flecha de dos puntas ↔. Ejemplo: O₃, NO₃⁻, CO₃²⁻.'],
  ['¿Cuándo hay estructuras de resonancia?', 'cómo sé si hay resonancia; cuándo hay resonancia', 'Cuando hay un enlace doble que se puede poner con distintos átomos iguales (o casi iguales) del central, sin mover ningún átomo. Por ejemplo, en NO₃⁻ el doble enlace puede ir con cualquiera de los 3 O.'],
  ['¿Qué flecha se usa en la resonancia?', 'flecha de resonancia; doble flecha', 'Una flecha de dos puntas (↔) entre las estructuras. Significa que la molécula real es una mezcla de todas.'],
  ['¿Cuáles son las excepciones a la regla del octeto?', 'excepciones del octeto; tipos de excepciones; cuando no se cumple el octeto', 'Son tres: 1. Número impar de electrones (como NO₂). 2. Menos de un octeto (como BF₃, en compuestos de boro, aluminio y berilio). 3. Más de un octeto (como PCl₅ o SF₆, con átomos del periodo 3 en adelante).'],
  ['¿Qué es la excepción de número impar de electrones?', 'número impar; electrón desapareado; radical; NO2', 'Cuando el total de electrones de valencia es impar no se pueden aparear todos, y no todos los átomos logran el octeto. Ejemplo NO₂: 17 e⁻; el N se queda con 7.'],
  ['¿Qué es la excepción de menos de un octeto?', 'menos de 8; octeto incompleto; BF3', 'Es cuando un átomo queda con menos de 8 electrones. Es rara y pasa en compuestos de boro, aluminio y berilio. Ejemplo BF₃: el B tiene solo 6 e⁻.'],
  ['¿Qué es la excepción de más de un octeto?', 'octeto expandido; más de 8; PCl5', 'Es cuando un átomo tiene más de 8 electrones de valencia. Solo pasa con átomos del periodo 3 en adelante (P, S, Cl, Br, I, Xe), que pueden tener 10, 12 o 14. Ejemplo PCl₅: el P tiene 10 e⁻; SF₆: el S tiene 12.'],
  ['¿Por qué el boro no cumple el octeto?', 'boro octeto; BF3 no cumple', 'El boro solo tiene 3 electrones de valencia, así que forma 3 enlaces y queda con 6 e⁻. No forma enlaces dobles con el F porque las cargas formales empeoran.'],
  ['¿Por qué el carbono, el nitrógeno y el oxígeno no pueden tener más de 8?', 'periodo 2 más de 8; N con 10 electrones', 'Porque son del periodo 2: solo tienen las subcapas 2s y 2p, donde caben 8 electrones. Los átomos del periodo 3 en adelante sí pueden tener más.'],
  ['¿Cómo sé si el átomo central cumple la regla del octeto?', 'revisar octeto; cumple o no cumple', 'Cuenta los electrones alrededor del central: cada punto vale 1 y cada raya vale 2. Si da 8, cumple. Si da menos, más o un número impar, es una excepción.'],
  ['¿Cuántos enlaces forma cada átomo normalmente?', 'cuántos enlaces forma el carbono; enlaces del nitrógeno; enlaces del oxígeno', 'H: 1 enlace. C: 4 enlaces. N: 3 enlaces y 1 par solitario. O: 2 enlaces y 2 pares solitarios. F, Cl, Br, I: 1 enlace y 3 pares solitarios. B: 3 enlaces.'],
  ['¿Cuántos electrones necesita el hidrógeno?', 'H dos electrones; dueto', 'Solo 2 (como el helio). Por eso forma un solo enlace y no lleva puntos.'],
  ['¿Qué elementos son diatómicos?', 'moléculas diatómicas; átomos en pares', 'H₂, N₂, O₂, F₂, Cl₂, Br₂ e I₂. Están formados por dos átomos iguales unidos por enlace covalente.'],
  ['¿Qué es la teoría RPECV?', 'VSEPR; repulsión de pares; RPECV', 'RPECV = repulsión de pares de electrones de la capa de valencia. Dice que los grupos de electrones alrededor del átomo central se separan lo más posible, y eso da la forma de la molécula.'],
  ['¿Qué es un grupo de electrones?', 'grupos de electrones RPECV; cómo cuento los grupos', 'Es cada enlace (sencillo, doble o triple cuenta como 1) o cada par solitario del átomo central. Ejemplo: el N del NH₃ tiene 3 enlaces + 1 par = 4 grupos.'],
  ['¿Cómo saco la forma de una molécula?', 'cómo determino la forma; geometría molecular', '1. Dibuja la estructura de Lewis. 2. Cuenta los grupos de electrones del central. 3. Mira cuántos son átomos enlazados y cuántos pares solitarios. 2 grupos = lineal; 3 = planar trigonal (o angular con 1 par); 4 = tetraédrica (piramidal trigonal con 1 par, angular con 2).'],
  ['¿Qué forma tiene una molécula con 2 grupos de electrones?', 'forma lineal; 180 grados', 'Lineal, con ángulo de 180°. Ejemplos: CO₂, HCN, BeCl₂.'],
  ['¿Qué forma tiene una molécula con 3 grupos de electrones?', 'planar trigonal; 120 grados', 'Si los 3 son átomos: planar trigonal, 120° (BF₃, H₂CO). Si 2 son átomos y 1 es par solitario: angular, cerca de 120° (SO₂, NO₂⁻, O₃).'],
  ['¿Qué forma tiene una molécula con 4 grupos de electrones?', 'tetraédrica; piramidal trigonal; angular; 109 grados', 'Geometría tetraédrica (109°). Con 4 átomos: tetraédrica (CH₄). Con 3 átomos y 1 par: piramidal trigonal (NH₃). Con 2 átomos y 2 pares: angular (H₂O).'],
  ['¿Por qué el agua es angular y no lineal?', 'forma del agua; H2O angular', 'Porque el O tiene 4 grupos de electrones: 2 enlaces y 2 pares solitarios. Los pares solitarios empujan a los H hacia abajo y la molécula queda angular (unos 105°).'],
  ['¿Por qué el NH₃ es piramidal?', 'forma del amoniaco; NH3 piramidal', 'El N tiene 4 grupos: 3 enlaces con H y 1 par solitario. El par solitario ocupa una esquina del tetraedro, así que los átomos forman una pirámide: piramidal trigonal.'],
  ['¿Cuál es la diferencia entre geometría de los grupos y forma?', 'geometría electrónica vs forma molecular', 'La geometría de los grupos cuenta todos los grupos (enlaces y pares solitarios). La forma solo mira dónde están los átomos. Por eso el H₂O tiene geometría tetraédrica pero forma angular.'],
  ['¿Qué pasa si dos estructuras tienen las mismas cargas formales?', 'dos estructuras iguales; empate de carga formal', 'Si cambian solo dónde está el enlace doble, son estructuras de resonancia y se dibujan todas. Si no, se prefiere la que tiene la carga negativa en el átomo más electronegativo.'],
  ['¿Dónde se pone la carga negativa en una estructura?', 'carga negativa en el más electronegativo', 'En el átomo más electronegativo (el más cercano al F en la tabla). Por ejemplo, en OCN⁻ la mejor estructura tiene el 1− sobre el O.'],
  ['¿Qué significa que el central tenga más de 8 para bajar la carga formal?', 'octeto expandido con carga formal; SO3 2-; ClO2-; IO3-', 'Con un central del periodo 3 o más (S, P, Cl, Br, I) se pueden formar enlaces dobles extra para que las cargas formales queden más pequeñas, aunque el central pase de 8. Ejemplo ClO₂⁻: O=Cl–O. Pregúntale a tu profe si prefiere esa o la que cumple el octeto; la app acepta las dos.'],
  ['¿Cómo se usa la sección Resolver de la app?', 'cómo uso resolver; solucionador', 'Escoge una molécula de la lista (guía, Práctica #2, libro o más) o escribe una fórmula con el teclado y su carga. Toca "Resolver" y ve los 6 pasos uno por uno con "Siguiente paso", o todos con "Ver todo".'],
  ['¿Cómo se usa la práctica de la app?', 'cómo practico; práctica paso a paso', 'Escoge el tema, si quieres ejercicios de tus hojas o nuevos, y cuántos. Cada molécula se resuelve en pasos: total de e⁻, átomo central, armar la estructura, cargas formales y octeto. Cada paso se corrige con explicación.'],
  ['¿Cómo armo la estructura en la práctica?', 'tocar enlaces; poner puntos en la app', 'Toca un enlace para cambiarlo de sencillo a doble a triple. Toca un átomo para agregarle un par de puntos (si das una vuelta completa se borran). Abajo ves cuántos electrones llevas usados.'],
  ['¿Qué son las Formas 3D de la app?', 'modelos 3D; girar moléculas', 'Son modelos de barras y esferas que puedes girar con el dedo. Los lóbulos de color son los pares solitarios del central. También hay un quiz para adivinar la forma.'],
  ['¿La app guarda mi progreso?', 'progreso guardado; se borra mi avance', 'Sí, en tu dispositivo (en el navegador). Si borras los datos del navegador o cambias de teléfono, empieza de cero.']
];

const BS = { 1: '–', 2: '=', 3: '≡' };
function describe(an) {
  const m = an.m, st = an.final;
  const bonds = m.bonds.map(([i, j], k) => m.atoms[i].el + BS[st.ord[k]] + m.atoms[j].el);
  const cnt = {}; bonds.forEach(b => cnt[b] = (cnt[b] || 0) + 1);
  const bTxt = Object.entries(cnt).map(([b, n]) => (n > 1 ? n + ' × ' : '') + b).join(', ');
  const lp = {}; m.atoms.forEach((a, i) => { if (st.lone[i]) { const k = a.el + '|' + st.lone[i]; lp[k] = (lp[k] || 0) + 1; } });
  const lTxt = Object.entries(lp).map(([k, n]) => { const [el, l] = k.split('|'); const p = l / 2; return `${n > 1 ? n + ' ' + el : el} con ${l % 2 ? l + ' e⁻ sueltos' : p + (p === 1 ? ' par solitario' : ' pares solitarios')}${n > 1 ? ' cada uno' : ''}`; }).join(', ');
  const cf = an.finalCF.map((c, i) => c ? `${m.atoms[i].el} ${E.cfTxt(c)}` : '').filter(Boolean);
  const val = E.valenceLines(an).map(l => l.txt).join(', ');
  let r = `Electrones: ${val}${m.q ? `; ${Math.abs(m.q) === 1 ? (m.q < 0 ? 'se suma 1 e⁻' : 'se resta 1 e⁻') : (m.q < 0 ? 'se suman ' : 'se restan ') + Math.abs(m.q) + ' e⁻'} por la carga` : ''} = ${an.total} e⁻. `;
  r += an.centrals.length === 1 && m.atoms.length > 2 ? `Átomo central: ${m.atoms[an.cMain].el}. ` : '';
  r += `Enlaces: ${bTxt}. ${lTxt ? 'Pares solitarios: ' + lTxt + '. ' : ''}`;
  r += `Cargas formales: ${cf.length ? cf.join(', ') : 'todas 0'}. `;
  if (an.resonance) r += `Tiene ${an.finals.length} estructuras de resonancia. `;
  if (an.expandedByChoice) r += `(También vale la que cumple el octeto, con solo enlaces sencillos.) `;
  r += E.octetText(an) + ' ';
  if (an.shape) r += `Forma: ${an.shape.name} (${an.shape.angle}).`;
  return r.trim();
}
const seen = new Set(), M = [];
for (const m of E.MOLS) { if (m.src === 'nuevo' || seen.has(m.key)) continue; seen.add(m.key); M.push(m); }
const plain = m => E.ftext(m.f, m.q);
const lines = C.map(([p, o, r]) => `P: ${p}\nO: ${o}\nR: ${r}`);
for (const m of M) {
  const an = E.analyze(m);
  const f = plain(m), raw = m.f + (m.q ? (m.q > 0 ? '+' : '-') : '');
  lines.push(`P: ¿Cuál es la estructura de Lewis de ${f}?\nO: Lewis del ${raw}; cómo se hace el ${raw}; estructura de ${raw}${m.num ? '; ejercicio ' + m.num : ''}${/^Ion [a-z]/.test(m.group) ? '; ' + m.group.toLowerCase() : ''}\nR: ${describe(an)}`);
}
const txt = lines.join('\n\n') + '\n';
fs.writeFileSync(path.join(__dirname, '..', 'preguntas-ebullo.txt'), txt);

// comprobar como leerBloque: bloques separados por línea en blanco, P/O/R, límites y repetidas
const blocks = txt.trim().split(/\n\s*\n/);
const ps = new Set(); let bad = 0;
for (const b of blocks) {
  const L = b.split('\n');
  const p = L.find(l => l.startsWith('P:')), r = L.findIndex(l => l.startsWith('R:'));
  const rTxt = L.slice(r).join('\n').slice(2).trim();
  if (!p || r < 0 || !rTxt) { bad++; console.log('vacía', b.slice(0, 60)); }
  if (p.length - 2 > 300 || rTxt.length > 4000) { bad++; console.log('larga', p); }
  if (L.slice(r + 1).some(l => /^\s*[POR]\s*[:.)\-]/.test(l))) { bad++; console.log('línea prohibida', p); }
  if (ps.has(p)) { bad++; console.log('repetida', p); } ps.add(p);
}
console.log(`${blocks.length} preguntas, ${bad} problemas`);
