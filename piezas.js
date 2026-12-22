// El logo de LiamLiTech tiene cinco piezas: dos trazos blancos, dos cian y un cuadrito.
// Aquí esas mismas cinco piezas se transforman en cada sección, según el scroll.
{
  const lienzo = document.getElementById("piezas");
  const ctx = lienzo.getContext("2d");
  const barra = document.getElementById("barra");
  const boton = document.getElementById("pausa");
  const paneles = [...document.querySelectorAll(".panel")];
  const contacto = document.getElementById("contacto");
  const campo = contacto.querySelector(".campo");
  const quieto = matchMedia("(prefers-reduced-motion: reduce)");
  const vertical = matchMedia("(max-width: 820px), (max-aspect-ratio: 1/1)");

  const BLANCO = "#ffffff", CIAN = "#22d3ee", NOCHE = "#0b0f1a";
  const COLORES = [BLANCO, BLANCO, CIAN, CIAN, CIAN];
  const { sin, cos, exp, PI, min, max, floor, abs } = Math;

  const limitar = (v) => min(1, max(0, v));
  const mezcla = (a, b, f) => a + (b - a) * f;
  const suave = (f) => f * f * f * (f * (f * 6 - 15) + 10);
  const salida = (f) => 1 - (1 - limitar(f)) ** 4;
  const rebote = (f) => {
    f = limitar(f);
    if (f < 1 / 2.75) return 7.5625 * f * f;
    if (f < 2 / 2.75) return 7.5625 * (f - 1.5 / 2.75) ** 2 + 0.75;
    if (f < 2.5 / 2.75) return 7.5625 * (f - 2.25 / 2.75) ** 2 + 0.9375;
    return 7.5625 * (f - 2.625 / 2.75) ** 2 + 0.984375;
  };

  // Una pieza: centro x, y; ancho, alto; giro; redondez (0 cuadrada, 1 círculo).
  // Las medidas son relativas al tamaño de la escena.
  const p = (x, y, w, h, giro = 0, r = 0) => [x, y, w, h, giro, r];
  const mezclarPieza = (a, b, f) => a.map((v, i) => mezcla(v, b[i], f));
  const caja = (x0, y0, x1, y1) =>
    p(((x0 + x1) / 2 - 1080) / 1104, ((y0 + y1) / 2 - 1080) / 1104, (x1 - x0) / 1104, (y1 - y0) / 1104);

  const LOGO = [
    caja(648, 528, 792, 1472), caja(648, 1328, 1272, 1472),
    caja(888, 688, 1032, 1632), caja(888, 1488, 1512, 1632),
    caja(1380, 600, 1492, 712),
  ];

  // Inicio: los trazos se dibujan y el cuadrito cae en su lugar.
  const logo = (t) => {
    const crecerAlto = ([x, y, w, h], f) => p(x, y - (h * (1 - f)) / 2, w, h * f);
    const crecerAncho = ([x, y, w, h], f) => p(x - (w * (1 - f)) / 2, y, w * f, f ? h : 0);
    const [a, b, c, d, punto] = LOGO;
    const caida = (t - 1.5) / 0.9;
    const ciclo = (t - 4) % 5;
    const salto = t > 4 && ciclo < 0.7 ? sin((ciclo / 0.7) * PI) : 0;
    return [
      crecerAlto(a, salida((t - 0.1) / 0.9)), crecerAncho(b, salida((t - 0.6) / 0.9)),
      crecerAlto(c, salida((t - 0.4) / 0.9)), crecerAncho(d, salida((t - 0.95) / 0.9)),
      p(punto[0], punto[1] - (1 - rebote(caida)) * 1.1 - salto * 0.09, punto[2], punto[3], (salto && ciclo / 0.7) * PI / 2),
    ];
  };

  // Apps y videojuegos: el cuadrito salta entre plataformas.
  const PLATAFORMAS = [p(-0.38, 0.34, 0.3, 0.055), p(-0.08, 0.08, 0.26, 0.055), p(0.2, 0.26, 0.24, 0.055), p(0.42, -0.1, 0.26, 0.055)];
  const RUTA = [0, 1, 2, 3, 2, 1];
  const juego = (t) => {
    const paso = t / 0.95;
    const n = floor(paso), f = paso - n;
    const desde = RUTA[n % 6], hasta = RUTA[(n + 1) % 6];
    const hundir = f * 0.95;
    const plataformas = PLATAFORMAS.map((q, i) =>
      p(q[0], q[1] + (i === desde ? 0.035 * exp(-6 * hundir) * sin(hundir * 16) : 0), q[2], q[3]));
    const v = limitar((f - 0.2) / 0.8);
    const lado = 0.115;
    const a = plataformas[desde], b = PLATAFORMAS[hasta];
    const ya = a[1] - a[3] / 2, yb = b[1] - b[3] / 2;
    const altura = 0.2 + abs(yb - ya) * 0.35;
    const aplastar = f < 0.2 ? sin((f / 0.2) * PI) * 0.28 : -sin(v * PI) * 0.06;
    const h = lado * (1 - aplastar), w = lado * (1 + aplastar * 0.7);
    const sentido = b[0] > a[0] ? 1 : -1;
    return [...plataformas, p(mezcla(a[0], b[0], v), mezcla(ya, yb, v) - 4 * altura * v * (1 - v) - h / 2, w, h, sentido * suave(v) * PI / 2)];
  };

  // Fondos animados: los trazos forman una pantalla y el cuadrito es el sol.
  const PANTALLA = { w: 0.58, h: 1 };
  const fondo = (t) => {
    const { w, h } = PANTALLA, g = 0.018;
    return [
      p(-w / 2, 0, g, h + g), p(0, -h / 2, w + g, g),
      p(w / 2, 0, g, h + g), p(0, h / 2, w + g, g),
      p(0.05 * sin(t * 0.35), -0.13 + 0.035 * sin(t * 0.6), 0.25, 0.25, 0, 1),
    ];
  };
  const OLAS = [
    { y: 0.0, a: 0.035, k: 6, v: 0.5, color: "#17607a" },
    { y: 0.1, a: 0.042, k: 5, v: -0.65, color: "#124a63" },
    { y: 0.2, a: 0.045, k: 6.5, v: 0.8, color: "#0f364d" },
    { y: 0.31, a: 0.04, k: 5.2, v: -0.95, color: "#0d2437" },
  ];

  // Diseño gráfico: las piezas prueban composiciones.
  const G = PI / 4;
  const COMPOSICIONES = [
    [p(-0.4, 0, 0.09, 0.92), p(0.1, 0.415, 0.72, 0.09), p(-0.25, 0.1, 0.09, 0.72), p(0.17, 0.265, 0.58, 0.09), p(0.14, -0.15, 0.6, 0.6, 0, 1)],
    [p(-0.2, -0.24, 0.12, 0.56, G), p(-0.02, 0, 1, 0.12, -G), p(0.24, 0.12, 0.12, 0.62, G), p(-0.3, 0.3, 0.2, 0.12, -G), p(0.32, -0.36, 0.2, 0.2, 0, 1)],
    [p(-0.24, -0.24, 0.44, 0.44), p(0.355, 0.24, 0.21, 0.44), p(0.24, -0.24, 0.44, 0.44, 0, 1), p(-0.24, 0.24, 0.44, 0.44), p(0.12, 0.355, 0.2, 0.2)],
  ];
  const diseno = (t) => {
    const paso = t / 2.4, n = floor(paso), f = (paso - n) * 2.4;
    const a = COMPOSICIONES[n % 3], b = COMPOSICIONES[(n + 1) % 3];
    return a.map((q, i) => mezclarPieza(q, b[i], suave(limitar((f - 1 - i * 0.07) / 1.05))));
  };

  // Modelado 3D: el logo gana volumen y gira (el volumen se dibuja en dibujarVolumen).
  const ESCENA_3D = 4;
  const modelado = (t) => [
    LOGO[0], caja(792, 1328, 1272, 1472),
    LOGO[2], caja(1032, 1488, 1512, 1632),
    p(LOGO[4][0], LOGO[4][1] + 0.025 * sin(t * 1.7), LOGO[4][2], LOGO[4][3]),
  ];
  const FONDO_PIEZA = [0.15, 0.15, 0.15, 0.15, 0.1];
  const PLANO_PIEZA = [-0.085, -0.085, 0.085, 0.085, 0.085];

  // Descargas: una flecha suelta el cuadrito en su bandeja.
  const descarga = (t) => {
    const f = (t % 2.6) / 2.6;
    const baja = 0.03 * sin(limitar(f / 0.3) * PI);
    const y = mezcla(0, 0.328, rebote((f - 0.12) / 0.38));
    const encoge = 1 - suave(limitar((f - 0.72) / 0.18));
    const d = 0.081, punta = 0.08 + baja;
    return [
      p(0, -0.22 + baja, 0.13, 0.58), p(-d - 0.021, punta - d - 0.021, 0.3, 0.13, G),
      p(d, punta - d, 0.13, 0.36, G), p(0, 0.425, 0.66, 0.09),
      p(0, y + (1 - encoge) * 0.055, 0.11, 0.11 * encoge),
    ];
  };

  const escenas = [logo, juego, fondo, diseno, modelado, descarga];

  let ancho = 0, alto = 0;
  let tiempo = 0, anterior = 0;
  let avance = -1;
  let pausado = false;
  const raton = { x: 0, y: 0, sx: 0, sy: 0 };

  const lugar = (i) => {
    if (vertical.matches) return [0.5, i ? 0.41 : 0.42, min(ancho * 0.78, alto * 0.44)];
    return i ? [0.72, 0.53, min(ancho * 0.4, alto * 0.68)] : [0.5, 0.44, min(ancho * 0.5, alto * 0.56)];
  };

  const dibujarPieza = ([x, y, w, h, giro, r], color) => {
    if (w <= 0 || h <= 0) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(giro);
    ctx.fillStyle = color;
    ctx.beginPath();
    if (r > 0.001 && ctx.roundRect) ctx.roundRect(-w / 2, -h / 2, w, h, (min(w, h) / 2) * min(1, r));
    else if (r > 0.5) ctx.ellipse(0, 0, w / 2, h / 2, 0, 0, PI * 2); // navegadores sin roundRect
    else ctx.rect(-w / 2, -h / 2, w, h);
    ctx.fill();
    ctx.restore();
  };

  // Las olas viven dentro del marco que forman los cuatro trazos.
  const dibujarOlas = (piezas, fuerza, t) => {
    const [izq, arriba, der, abajo] = piezas;
    const x0 = izq[0], x1 = der[0], y0 = arriba[1], y1 = abajo[1];
    if (x1 <= x0 || y1 <= y0) return;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x0, y0, x1 - x0, y1 - y0);
    ctx.clip();
    ctx.globalAlpha = fuerza;
    for (const ola of OLAS) {
      const base = mezcla(0.55, ola.y, fuerza);
      ctx.fillStyle = ola.color;
      ctx.beginPath();
      ctx.moveTo(x0, y1);
      for (let i = 0; i <= 48; i++) {
        const x = mezcla(x0, x1, i / 48);
        ctx.lineTo(x, base + ola.a * (sin(x * ola.k * 2 + t * ola.v * 1.6) + 0.4 * sin(x * ola.k * 4.3 - t * ola.v)));
      }
      ctx.lineTo(x1, y1);
      ctx.fill();
    }
    ctx.restore();
  };

  // Contorno de una pieza, en el sentido de las agujas del reloj.
  const contorno = ([x, y, w, h, giro, r]) => {
    const radio = (min(w, h) / 2) * limitar(r);
    const pasos = radio > 0.001 ? 10 : 0;
    const c = cos(giro), s = sin(giro), puntos = [];
    [[1, 1], [-1, 1], [-1, -1], [1, -1]].forEach(([sx, sy], esquina) => {
      for (let i = 0; i <= pasos; i++) {
        const a = pasos ? (esquina + i / pasos) * (PI / 2) : 0;
        const px = sx * (w / 2 - radio) + radio * cos(a), py = sy * (h / 2 - radio) + radio * sin(a);
        puntos.push([x + px * c - py * s, y + px * s + py * c]);
      }
    });
    return puntos;
  };

  const RGB = COLORES.map((color) => [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16)));
  const SOMBRA = [11, 32, 58];
  const LUZ = [-0.35, -0.5, 0.79];

  // Convierte las piezas en bloques, los gira y pinta sus caras de atrás hacia adelante.
  // Con fuerza 0 el resultado es igual al dibujo plano.
  const dibujarVolumen = (piezas, fuerza, t) => {
    const ay = fuerza * (0.95 * sin(t * 0.6) + raton.sx * 0.35);
    const ax = fuerza * (0.42 + 0.16 * sin(t * 0.43) - raton.sy * 0.25);
    const cy = cos(ay), sy = sin(ay), cx = cos(ax), sx = sin(ax);
    const girar = ([x, y, z]) => {
      const x1 = x * cy + z * sy, z1 = z * cy - x * sy;
      return [x1, y * cx + z1 * sx, z1 * cx - y * sx];
    };
    const vista = [-cx * sy, -sx, cx * cy];

    const bloques = piezas.map((q, i) => {
      const puntos = contorno(q);
      const z0 = (PLANO_PIEZA[i] - FONDO_PIEZA[i] / 2) * fuerza, z1 = (PLANO_PIEZA[i] + FONDO_PIEZA[i] / 2) * fuerza;
      const xs = puntos.map((v) => v[0]), ys = puntos.map((v) => v[1]);
      return { i, puntos, z0, z1, desde: [min(...xs), min(...ys), z0], hasta: [max(...xs), max(...ys), z1] };
    });
    // a tapa a b si algún eje los separa y a queda del lado de quien mira.
    const tapa = (a, b) => [0, 1, 2].some((e) =>
      (a.desde[e] >= b.hasta[e] - 1e-6 && vista[e] > 1e-4) || (a.hasta[e] <= b.desde[e] + 1e-6 && vista[e] < -1e-4));
    const pendientes = [...bloques], orden = [];
    while (pendientes.length) {
      const n = pendientes.findIndex((a) => !pendientes.some((b) => b !== a && tapa(a, b) && !tapa(b, a)));
      orden.push(...pendientes.splice(max(0, n), 1));
    }

    ctx.lineWidth = 0.003;
    ctx.lineJoin = "round";
    for (const { i, puntos, z0, z1 } of orden) {
      const cara = (vertices, normal) => {
        const n = girar(normal);
        if (n[2] <= 0) return;
        const luz = min(1, 0.3 + (0.7 * max(0, n[0] * LUZ[0] + n[1] * LUZ[1] + n[2] * LUZ[2])) / LUZ[2]);
        const color = `rgb(${RGB[i].map((v, k) => Math.round(mezcla(SOMBRA[k], v, luz))).join()})`;
        ctx.fillStyle = ctx.strokeStyle = color;
        ctx.beginPath();
        vertices.forEach((v) => ctx.lineTo(...girar(v).slice(0, 2)));
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      };
      puntos.forEach(([x, y], k) => {
        const [u, v] = puntos[(k + 1) % puntos.length];
        const largo = Math.hypot(u - x, v - y);
        if (largo > 1e-6) cara([[x, y, z0], [u, v, z0], [u, v, z1], [x, y, z1]], [(v - y) / largo, (x - u) / largo, 0]);
      });
      cara(puntos.map(([x, y]) => [x, y, z1]), [0, 0, 1]);
      cara(puntos.map(([x, y]) => [x, y, z0]), [0, 0, -1]);
    }
  };

  const dibujar = () => {
    const k = min(escenas.length - 2, max(0, floor(avance)));
    const f = avance - k;
    const a = escenas[k](tiempo), b = f > 0 ? escenas[k + 1](tiempo) : a;
    const piezas = a.map((q, i) => mezclarPieza(q, b[i], suave(limitar(f * 1.28 - i * 0.07))));
    const la = lugar(k), lb = lugar(k + 1), g = suave(limitar(f));
    const [cx, cy, escala] = la.map((v, i) => mezcla(v, lb[i], g));

    ctx.fillStyle = NOCHE;
    ctx.fillRect(0, 0, ancho, alto);
    ctx.save();
    ctx.translate(cx * ancho, cy * alto);
    ctx.scale(escala, escala);
    piezas.forEach((q, i) => {
      const cerca = i === 4 ? 0.026 : 0.01;
      q[0] += raton.sx * cerca;
      q[1] += raton.sy * cerca;
    });
    const volumen = suave(limitar((1 - abs(avance - ESCENA_3D)) * 1.25));
    if (volumen > 0) {
      dibujarVolumen(piezas, volumen, tiempo);
      ctx.restore();
      return;
    }
    dibujarPieza(piezas[4], COLORES[4]);
    const olas = suave(limitar(1 - abs(avance - 2) * 1.7));
    if (olas > 0) dibujarOlas(piezas, olas, tiempo);
    for (let i = 0; i < 4; i++) dibujarPieza(piezas[i], COLORES[i]);
    ctx.restore();
  };

  // Lee el scroll: cuánto ha entrado cada panel.
  const leerScroll = () => {
    let meta = 0;
    paneles.forEach((panel, i) => {
      const r = panel.getBoundingClientRect();
      const entra = i ? limitar((alto - r.top) / alto) : 1;
      const sale = limitar((alto - r.bottom) / alto);
      if (i) meta += entra;
      const texto = panel.firstElementChild;
      const ultimo = i === paneles.length - 1;
      texto.style.setProperty("--ver", (suave(limitar((entra - 0.6) / 0.38)) * (ultimo ? 1 : 1 - suave(limitar(sale / 0.38)))).toFixed(3));
    });
    const r = contacto.getBoundingClientRect();
    const abre = quieto.matches ? 1 : suave(limitar((alto - r.top) / (alto * 0.8)));
    const lado = min(ancho, alto) * 0.12;
    campo.style.setProperty("--x", `${((1 - abre) * (ancho - lado)) / 2}px`);
    campo.style.setProperty("--y", `${((1 - abre) * (r.height - lado)) / 2}px`);
    campo.style.setProperty("--ver", suave(limitar((abre - 0.7) / 0.3)).toFixed(3));
    barra.classList.toggle("clara", r.top < 30 && abre > 0.95);
    return meta;
  };

  const cuadro = (ahora) => {
    requestAnimationFrame(cuadro);
    const dt = min(0.05, (ahora - anterior) / 1000);
    anterior = ahora;
    if (!ancho) return;
    const meta = leerScroll();
    if (quieto.matches) {
      tiempo = 3;
      avance = Math.round(meta);
    } else {
      if (!pausado) tiempo += dt;
      avance = avance < 0 ? meta : mezcla(avance, meta, 1 - exp(-dt * 9));
      if (abs(avance - meta) < 0.0005) avance = meta;
      raton.sx = mezcla(raton.sx, raton.x, 1 - exp(-dt * 4));
      raton.sy = mezcla(raton.sy, raton.y, 1 - exp(-dt * 4));
    }
    if (paneles[paneles.length - 1].getBoundingClientRect().bottom > 0) dibujar();
  };

  const medida = new ResizeObserver(() => {
    const densidad = min(devicePixelRatio || 1, 2);
    ancho = lienzo.clientWidth;
    alto = lienzo.clientHeight;
    lienzo.width = ancho * densidad;
    lienzo.height = alto * densidad;
    ctx.setTransform(densidad, 0, 0, densidad, 0, 0);
    if (avance >= 0) dibujar();
  });
  medida.observe(lienzo);

  addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    raton.x = (e.clientX / innerWidth) * 2 - 1;
    raton.y = (e.clientY / innerHeight) * 2 - 1;
  });

  boton.hidden = quieto.matches;
  boton.addEventListener("click", () => {
    pausado = !pausado;
    if (pausado) tiempo = max(tiempo, 3);
    boton.setAttribute("aria-pressed", pausado);
    boton.setAttribute("aria-label", pausado ? "Reanudar animación" : "Pausar animación");
  });
  requestAnimationFrame(cuadro);
}
