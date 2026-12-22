// Muestra las versiones publicadas en GitHub Releases, con sus archivos.
{
  const REPO = "LiamLi01K/web-liamlitech";
  const PAGINA = `https://github.com/${REPO}/releases`;
  const lista = document.getElementById("lista-descargas");
  const estado = document.getElementById("estado-descargas");

  const SISTEMAS = {
    apk: "Android", exe: "Windows", msi: "Windows", dmg: "Mac", pkg: "Mac",
    appimage: "Linux", deb: "Linux", zip: "ZIP", rar: "RAR", "7z": "7z",
  };

  // Todo entra como texto, nunca como HTML.
  const crear = (etiqueta, clase, ...hijos) => {
    const el = document.createElement(etiqueta);
    if (clase) el.className = clase;
    el.append(...hijos);
    return el;
  };
  const enlace = (texto, url) => {
    const a = crear("a", "", texto);
    a.href = url;
    return a;
  };
  const peso = (bytes) => {
    const mb = bytes / 1048576;
    const [valor, unidad] = mb >= 1024 ? [mb / 1024, "GB"] : mb >= 1 ? [mb, "MB"] : [Math.max(1, bytes / 1024), "KB"];
    return `${valor.toLocaleString("es", { maximumFractionDigits: unidad === "KB" ? 0 : 1 })} ${unidad}`;
  };

  // "App_64bits.apk" → 64. Sin variante en el nombre, 0.
  const bits = (dato) => Number(dato.name.match(/(?:^|\D)(32|64)[ ._-]?bits?/i)?.[1] ?? 0);

  const archivo = (dato) => {
    const extension = dato.name.split(".").pop().toLowerCase();
    const detalle = [SISTEMAS[extension], bits(dato) && `${bits(dato)} bits`].filter(Boolean).join(", ");
    const a = enlace(detalle ? `Descargar (${detalle})` : "Descargar", dato.browser_download_url);
    a.append(crear("small", "", `${dato.name}, ${peso(dato.size)}`));
    return a;
  };

  // "yuma-downloader-2.0.0" → "yuma-downloader". Une las versiones de una misma app.
  const clave = (version) => version.tag_name.replace(/-v?\d[^-]*$/i, "");

  // Se lee de iconos/<clave>.png. Si no existe, la app sale sin icono.
  const icono = (version) => {
    const img = crear("img", "icono");
    img.alt = "";
    img.width = img.height = 96;
    img.onerror = () => img.remove();
    img.src = `iconos/${encodeURIComponent(clave(version))}.png`;
    return img;
  };

  // Descargas reales que cuenta GitHub, sumando todas las versiones de la app.
  const contador = (version, versiones) => {
    const total = versiones.filter((v) => clave(v) === clave(version))
      .flatMap((v) => v.assets).reduce((suma, dato) => suma + dato.download_count, 0);
    return total ? [crear("p", "contador", crear("b", "", total.toLocaleString("es")), total === 1 ? " descarga" : " descargas")] : [];
  };

  const app = (version, versiones) => {
    const fecha = new Date(version.published_at).toLocaleDateString("es", { day: "numeric", month: "long", year: "numeric" });
    const datos = [version.tag_name, fecha, version.prerelease && "versión de prueba"].filter(Boolean).join(", ");
    const info = crear("div", "", crear("div", "cabecera", icono(version), ...contador(version, versiones)), crear("h3", "", version.name || version.tag_name), crear("p", "datos", datos));
    if (version.body) info.append(crear("p", "texto-app", version.body.trim()));
    const archivos = [...version.assets].sort((a, b) => bits(b) - bits(a));
    return crear("article", "app", info, crear("div", "archivos", ...archivos.map(archivo)));
  };

  const cargar = async () => {
    try {
      const respuesta = await fetch(`https://api.github.com/repos/${REPO}/releases?per_page=100`);
      if (!respuesta.ok) throw new Error(`GitHub respondió ${respuesta.status}`);
      const versiones = (await respuesta.json()).filter((v) => !v.draft && v.assets.length);
      lista.replaceChildren(...versiones.map((v) => app(v, versiones)));
      lista.hidden = !versiones.length;
      estado.textContent = versiones.length
        ? "Mis aplicaciones y juegos, listos para instalar."
        : "Muy pronto. Mi primera aplicación aparecerá aquí.";
    } catch (error) {
      console.error(error);
      estado.replaceChildren("No se pudo cargar la lista. ", enlace("Ábrela en GitHub", PAGINA));
    }
  };
  cargar();
}
