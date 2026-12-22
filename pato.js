// El patito: la mascota de LiamLiTech. Vive en Contacto y sigue el cursor (o el dedo).
{
  const lienzo = document.getElementById("pato");
  const ctx = lienzo.getContext("2d");
  const campo = lienzo.parentElement;
  const pausa = document.getElementById("pausa");
  const quieto = matchMedia("(prefers-reduced-motion: reduce)");

  // Cada letra es un píxel. Mira hacia la derecha.
  const COLORES = { a: "#1c3185", o: "#101d57", l: "#3f5fd0", b: "#ffffff", n: "#0b0f1a", p: "#22d3ee", q: "#12a3bb", s: "#e3e7f0" };
  const CUERPO = [
    "......aaaaa.....",
    ".....aaaaaaa....",
    ".....aaaabna....",
    ".....aaaannappp.",
    ".....aaaaaapppp.",
    ".....oaaaaaaqq..",
    "a.....oaaaa.....",
    "aa...aaaaaaa....",
    "aaaaaaaaaaaaa...",
    "aaaallllllaaa...",
    "aaaalllllaaaa...",
    ".aaaallllaaaa...",
    ".oaaaaaaaaaao...",
    "...oooooooo.....",
  ];
  const PATAS = {
    quieto: [".....p...p......", ".....pp..pp....."],
    abierto: ["....p.....p.....", "....pp....pp...."],
    junto: ["......pp........", "......ppp......."],
  };
  const LADO = 16, ALTO = 18;
  lienzo.width = LADO;
  lienzo.height = ALTO;

  const { hypot, min, max, round, sin, PI, random, floor } = Math;
  let escala = 6, anterior = 0, cuadro = 0;
  let x = -120, y = 0, vx = 0, vy = 0;
  let mira = 1, recorrido = 0, salto = 0, ultimo = "";
  let cursor = null, tactil = false, paseo = null, proximo = 0;

  const pintar = (patas, sube, parpadea) => {
    const clave = patas + sube + parpadea + mira;
    if (clave === ultimo) return;
    ultimo = clave;
    ctx.setTransform(mira, 0, 0, 1, mira < 0 ? LADO : 0, 0);
    ctx.clearRect(0, 0, LADO, ALTO);
    ctx.fillStyle = COLORES.s;
    ctx.fillRect(2, ALTO - 1, 11, 1);
    const filas = (dibujo, y0) => dibujo.forEach((fila, j) => [...fila].forEach((letra, i) => {
      if (letra === ".") return;
      ctx.fillStyle = COLORES[parpadea && (letra === "b" || letra === "n") ? (j === 3 ? "o" : "a") : letra];
      ctx.fillRect(i, y0 + j, 1, 1);
    }));
    filas(PATAS[patas], ALTO - 3);
    filas(CUERPO, 1 - sube);
  };

  const colocar = () => {
    const brinco = sin(salto * PI) * 8;
    const px = round((x - (LADO * escala) / 2) / 2) * 2;
    const py = round((y - ALTO * escala) / 2) * 2 - round(brinco) * escala;
    lienzo.style.transform = `translate(${px}px, ${py}px)`;
  };

  const medir = () => {
    escala = campo.clientWidth < 760 ? 5 : 6;
    lienzo.style.width = `${LADO * escala}px`;
    lienzo.style.height = `${ALTO * escala}px`;
    if (quieto.matches) {
      x = campo.clientWidth * 0.75;
      y = campo.clientHeight * 0.55;
    }
    colocar();
  };

  // A dónde quiere ir: junto al cursor, o de paseo si no hay ninguno.
  const destino = (ahora) => {
    const w = campo.clientWidth, h = campo.clientHeight;
    const medio = (LADO * escala) / 2;
    let meta;
    if (cursor) {
      const r = campo.getBoundingClientRect();
      const cx = cursor.x - r.left, cy = cursor.y - r.top;
      // Se queda a un lado para no tapar lo que señalas.
      meta = [cx + (x < cx ? -1 : 1) * medio * 1.35, cy + medio];
    } else {
      if (!paseo || ahora > proximo) {
        paseo = [0.55 + random() * 0.35, 0.36 + random() * 0.24];
        proximo = ahora + 2600 + random() * 2600;
      }
      meta = [paseo[0] * w, paseo[1] * h];
    }
    return [min(w - medio, max(medio, meta[0])), min(h - 8, max(ALTO * escala + 60, meta[1]))];
  };

  const animar = (ahora) => {
    cuadro = requestAnimationFrame(animar);
    const dt = min(0.05, (ahora - anterior) / 1000);
    anterior = ahora;
    if (pausa.getAttribute("aria-pressed") === "true") return;
    if (cursor && tactil && ahora - cursor.t > 3500) cursor = null;

    const [mx, my] = destino(ahora);
    const dx = mx - x, dy = my - y, lejos = hypot(dx, dy);
    const rapidez = lejos < 6 ? 0 : min(cursor ? 620 : 170, lejos * 3.2);
    const f = 1 - Math.exp(-dt * 7);
    vx += ((lejos ? (dx / lejos) * rapidez : 0) - vx) * f;
    vy += ((lejos ? (dy / lejos) * rapidez : 0) - vy) * f;
    x += vx * dt;
    y += vy * dt;
    const paso = hypot(vx, vy);
    recorrido += paso * dt;
    salto = salto > 0 ? max(0, salto - dt * 2.4) : 0;

    if (Math.abs(vx) > 14) mira = vx > 0 ? 1 : -1;
    else if (cursor && paso < 14) mira = cursor.x - campo.getBoundingClientRect().left > x ? 1 : -1;

    const camina = paso > 14;
    const tiempo = floor(recorrido / (escala * 4)) % 2;
    pintar(
      camina ? (tiempo ? "abierto" : "junto") : "quieto",
      camina ? tiempo ^ 1 : 0,
      !camina && ahora % 3200 < 140
    );
    colocar();
  };

  const mover = (e) => {
    tactil = e.pointerType !== "mouse";
    cursor = { x: e.clientX, y: e.clientY, t: performance.now() };
  };
  addEventListener("pointermove", mover);
  addEventListener("pointerdown", (e) => {
    mover(e);
    if (!salto) salto = 1;
  });
  document.documentElement.addEventListener("pointerleave", () => { cursor = null; });

  const medida = new ResizeObserver(medir);
  medida.observe(campo);
  y = campo.clientHeight * 0.5;
  pintar("quieto", 0, false);

  const vista = new IntersectionObserver(([entrada]) => {
    cancelAnimationFrame(cuadro);
    if (entrada.isIntersecting && !quieto.matches) {
      anterior = performance.now();
      cuadro = requestAnimationFrame(animar);
    }
  });
  vista.observe(campo);
}
