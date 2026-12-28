// El código de los retos y de los programas para empezar. Nombres que se entienden en casi cualquier lengua. Lo que se dice de cada uno está en codigo.js.
// que: predice (qué va a salir), ordena (poner las líneas en su lugar), arregla (tiene un error), escribe (desde cero).
export const RETOS_C = [
  { k: 'cuentas', que: 'predice', x: 'print(2 + 3 * 4)', ops: ['14', '20', '2 + 3 * 4'] },
  { k: 'nombres', que: 'predice', x: 'animal = "puma"\nprint(animal)\nprint("animal")', ops: ['puma\nanimal', 'puma\npuma', 'animal\nanimal'] },
  { k: 'comillas', que: 'arregla', x: 'animal = "puma\nprint(animal)', bien: 'animal = "puma"\nprint(animal)' },
  { k: 'multiplica', que: 'escribe', x: '', bien: 'print(12 * 12)' },
  { k: 'repite', que: 'ordena', x: 'for n in range(3):\n    print(n)\nprint("final")' },
  { k: 'suma', que: 'predice', x: 'total = 0\nfor n in range(1, 5):\n    total = total + n\nprint(total)', ops: ['10', '15', '1\n2\n3\n4'] },
  { k: 'decide', que: 'arregla', x: 'n = 7\nif n > 5\n    print("sol")\nelse:\n    print("luna")', bien: 'n = 7\nif n > 5:\n    print("sol")\nelse:\n    print("luna")' },
  { k: 'pares', que: 'escribe', x: 'for n in range(1, 11):\n    ', bien: 'for n in range(2, 11, 2):\n    print(n)' },
  { k: 'listas', que: 'predice', x: 'animal = ["puma", "panda", "koala"]\nprint(animal[1])\nprint(len(animal))', ops: ['panda\n3', 'puma\n3', 'panda\n2'] },
  { k: 'fuera', que: 'arregla', x: 'color = ["azul", "gris", "rosa"]\nfor n in range(4):\n    print(color[n])', bien: 'color = ["azul", "gris", "rosa"]\nfor n in range(3):\n    print(color[n])' },
  { k: 'funcion', que: 'ordena', x: 'def area(base, alto):\n    total = base * alto\n    return total\nprint(area(3, 4))' },
  { k: 'mezcla', que: 'arregla', x: 'total = 3\nprint("Total: " + total)', bien: 'total = 3\nprint("Total: " + str(total))' },
  { k: 'doble', que: 'escribe', x: 'def doble(n):\n    \n\nprint(doble(4))\nprint(doble(10))', bien: 'def doble(n):\n    return n * 2\nprint(doble(4))\nprint(doble(10))', prueba: ['\nprint(doble(-3))', '-6'] },
  { k: 'tic', que: 'escribe', x: 'for n in range(1, 16):\n    ', bien: 'for n in range(1, 16):\n    if n % 3 == 0:\n        print("tic")\n    else:\n        print(n)' },
  { k: 'dentro', que: 'ordena', x: 'a = 0\nwhile a < 3:\n    a = a + 1\n    print(a)\nprint("final")' },
  { k: 'placa', que: 'escribe', placa: 1, x: 'from machine import Pin\nimport time\n\nled = Pin(13, Pin.OUT)\nled.on()\ntime.sleep(0.5)\nled.off()\n', bien: 'from machine import Pin\nimport time\nled = Pin(13, Pin.OUT)\nfor n in range(3):\n    led.on()\n    time.sleep(0.5)\n    led.off()\n    time.sleep(0.5)', veces: 3 },
];
export const COMIENZOS_C = {
  adivina: 'import random\n\nn = random.randint(1, 20)\nx = 0\nwhile x != n:\n    x = int(input("1 - 20: "))\n    if x < n:\n        print("+")\n    elif x > n:\n        print("-")\nprint("= " + str(n))',
  estrellas: 'alto = 7\nfor n in range(1, alto + 1):\n    print(" " * (alto - n) + "*" * (2 * n - 1))',
  boton: 'from machine import Pin\nimport time\n\nled = Pin(13, Pin.OUT)\nboton = Pin(2, Pin.IN)\n\nwhile True:\n    led.value(boton.value())\n    time.sleep(0.05)',
  luz: 'from machine import Pin, ADC\nimport time\n\nled = Pin(13, Pin.OUT)\nluz = ADC(26)\n\nwhile True:\n    if luz.read_u16() < 20000:\n        led.on()\n    else:\n        led.off()\n    time.sleep(0.1)',
  pagina: '<!doctype html>\n<meta charset="utf-8">\n<title>1</title>\n<style>\n  body { background: #14202b; color: #f3e7d2; font-family: Georgia, serif; padding: 2em }\n  h1 { color: #ff9a62 }\n</style>\n\n<h1>Hola</h1>\n<p>…</p>',
  cuenta: '<!doctype html>\n<meta charset="utf-8">\n<style>\n  button { font-size: 2em; padding: .5em 1em; border-radius: 12px }\n</style>\n\n<button id="mas">0</button>\n\n<script>\n  let n = 0;\n  const mas = document.querySelector("#mas");\n  mas.addEventListener("click", () => {\n    n = n + 1;\n    mas.textContent = n;\n  });\n</script>',
  dibujo: '<!doctype html>\n<meta charset="utf-8">\n<canvas id="c" width="320" height="220"></canvas>\n\n<script>\n  const c = document.querySelector("#c").getContext("2d");\n  let x = 20, dx = 2;\n  function paso() {\n    c.fillStyle = "#14202b";\n    c.fillRect(0, 0, 320, 220);\n    c.fillStyle = "#ff9a62";\n    c.beginPath();\n    c.arc(x, 110, 18, 0, 7);\n    c.fill();\n    x += dx;\n    if (x > 302 || x < 18) dx = -dx;\n    requestAnimationFrame(paso);\n  }\n  paso();\n</script>',
};
/** Un programa partido para armarlo: las líneas en desorden, siempre distinto del orden bueno. */
export function revueltasC(x, az = Math.random) { const l = x.split('\n').filter((y) => y.trim()); let r = l; for (let k = 0; k < 9 && r.join() === l.join(); k++) { r = [...l]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(az() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } } return r; }
/** Lo que se ve raro en una página sin correrla: etiquetas que no cierran o se cruzan. [[línea, qué, etiqueta]] */
export function miraHtmlC(x) { const sola = /^(area|base|br|col|embed|hr|img|input|link|meta|source|track|wbr|!doctype)$/i; const libre = /^(p|li|td|tr|th|dt|dd|option|html|body|head|thead|tbody)$/i; const r = []; const p = []; const y = x.replace(/<!--[\s\S]*?-->|(<(script|style)\b[^>]*>)[\s\S]*?(?=<\/\2>)/gi, (m, a = '') => a + m.slice(a.length).replace(/[^\n]/g, ' ')); for (const m of y.matchAll(/<(\/?)([!a-z][a-z0-9-]*)\b[^>]*?(\/?)>/gi)) { const lin = y.slice(0, m.index).split('\n').length; const n = m[2].toLowerCase(); if (sola.test(n) || m[3]) continue; if (!m[1]) { p.push([n, lin]); continue; } while (p.length && p.at(-1)[0] !== n && libre.test(p.at(-1)[0])) p.pop(); if (p.at(-1)?.[0] === n) p.pop(); else { const i = p.findLastIndex((z) => z[0] === n); if (i < 0) r.push([lin, 'sobra', n]); else { for (const z of p.slice(i + 1)) r.push([z[1], 'abierta', z[0]]); p.length = i; } } } for (const z of p) if (!libre.test(z[0])) r.push([z[1], 'abierta', z[0]]); return r.slice(0, 6); }
