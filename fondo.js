// Fondo animado del inicio: un paisaje de bloques, con los colores del logo.
{
  const lienzo = document.getElementById("fondo");
  const boton = document.getElementById("pausa");
  const ctx = lienzo.getContext("2d");
  const capas = [
    { color: "#101c31", alto: 0.42, velocidad: 0.25, semilla: 1 },
    { color: "#12314a", alto: 0.29, velocidad: 0.55, semilla: 5 },
    { color: "#15536b", alto: 0.16, velocidad: 1.1, semilla: 9 },
  ];
  let ancho = 0, alto = 0, bloque = 32;
  let tiempo = 40, anterior = 0, cuadro = 0;
  let visible = true;
  let pausado = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const relieve = (x, s) =>
    Math.sin(x * 0.31 + s) + Math.sin(x * 0.13 + s * 2.7) * 1.3 + Math.sin(x * 0.71 + s * 4.1) * 0.5;

  const dibujar = () => {
    ctx.fillStyle = "#0b0f1a";
    ctx.fillRect(0, 0, ancho, alto);

    for (let i = 0; i < 46; i++) {
      const x = ((i * 0.618034) % 1) * ancho;
      const y = ((i * 0.381966 * 1.7) % 1) * alto * 0.62;
      ctx.globalAlpha = 0.25 + 0.3 * (1 + Math.sin(tiempo * 0.9 + i * 2.4)) / 2;
      ctx.fillStyle = i % 5 ? "#ffffff" : "#22d3ee";
      const lado = i % 5 ? 3 : 5;
      ctx.fillRect(Math.round(x), Math.round(y), lado, lado);
    }
    ctx.globalAlpha = 1;

    for (const capa of capas) {
      const avance = tiempo * capa.velocidad;
      const primera = Math.floor(avance);
      const base = Math.round((alto * capa.alto) / bloque);
      ctx.fillStyle = capa.color;
      for (let c = 0; c <= ancho / bloque + 1; c++) {
        const h = Math.max(1, base + Math.round(relieve(primera + c, capa.semilla))) * bloque;
        const x = Math.floor((c - (avance - primera)) * bloque);
        ctx.fillRect(x, alto - h, bloque + 1, h);
      }
    }
  };

  const animar = (ahora) => {
    cuadro = requestAnimationFrame(animar);
    if (ahora - anterior < 32) return;
    tiempo += Math.min(ahora - anterior, 100) / 1000;
    anterior = ahora;
    dibujar();
  };
  const actualizar = () => {
    cancelAnimationFrame(cuadro);
    boton.textContent = pausado ? "Animar fondo" : "Pausar fondo";
    if (!pausado && visible) cuadro = requestAnimationFrame(animar);
  };

  const medida = new ResizeObserver(() => {
    const escala = Math.min(devicePixelRatio || 1, 2);
    ancho = lienzo.clientWidth;
    alto = lienzo.clientHeight;
    bloque = ancho < 760 ? 22 : 36;
    lienzo.width = ancho * escala;
    lienzo.height = alto * escala;
    ctx.setTransform(escala, 0, 0, escala, 0, 0);
    dibujar();
  });
  medida.observe(lienzo);

  const vista = new IntersectionObserver(([entrada]) => {
    visible = entrada.isIntersecting;
    actualizar();
  });
  vista.observe(lienzo);

  boton.addEventListener("click", () => {
    pausado = !pausado;
    actualizar();
  });
  actualizar();
}
