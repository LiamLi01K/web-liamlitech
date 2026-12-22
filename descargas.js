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

  const archivo = (dato) => {
    const extension = dato.name.split(".").pop().toLowerCase();
    const sistema = SISTEMAS[extension];
    const a = enlace(sistema ? `Descargar (${sistema})` : "Descargar", dato.browser_download_url);
    a.append(crear("small", "", `${dato.name}, ${peso(dato.size)}`));
    return a;
  };

  const app = (version) => {
    const fecha = new Date(version.published_at).toLocaleDateString("es", { day: "numeric", month: "long", year: "numeric" });
    const datos = [version.tag_name, fecha, version.prerelease && "versión de prueba"].filter(Boolean).join(", ");
    const info = crear("div", "", crear("h3", "", version.name || version.tag_name), crear("p", "datos", datos));
    if (version.body) info.append(crear("p", "texto-app", version.body.trim()));
    return crear("article", "app", info, crear("div", "archivos", ...version.assets.map(archivo)));
  };

  const cargar = async () => {
    try {
      const respuesta = await fetch(`https://api.github.com/repos/${REPO}/releases?per_page=100`);
      if (!respuesta.ok) throw new Error(`GitHub respondió ${respuesta.status}`);
      const versiones = (await respuesta.json()).filter((v) => !v.draft && v.assets.length);
      lista.replaceChildren(...versiones.map(app));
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
