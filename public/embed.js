/*
 * Catálogo y pedidos de la florería, para pegar en cualquier página web.
 *
 *   <div id="floreria"></div>
 *   <script src="https://TU-DOMINIO/embed.js" async></script>
 *
 * Opcional: data-contenedor="otro-id" en el <script> para usar otro contenedor.
 */
(function () {
  var script = document.currentScript;
  if (!script) return;
  var origin = new URL(script.src).origin;
  var id = script.getAttribute("data-contenedor") || "floreria";
  var box = document.getElementById(id);
  if (!box) {
    box = document.createElement("div");
    script.parentNode.insertBefore(box, script);
  }
  if (box.getAttribute("data-floreria-listo")) return;
  box.setAttribute("data-floreria-listo", "1");

  var frame = document.createElement("iframe");
  frame.src = origin + "/embed";
  frame.title = "Catálogo y pedidos de flores";
  frame.loading = "lazy";
  frame.setAttribute("allow", "clipboard-write");
  frame.setAttribute("scrolling", "no"); // la altura la ajusta el propio contenido; sin barra interna
  frame.style.cssText = "display:block;width:100%;min-height:640px;border:0;background:transparent;color-scheme:light";
  box.appendChild(frame);

  window.addEventListener("message", function (e) {
    if (e.origin !== origin || e.source !== frame.contentWindow || !e.data) return;
    if (e.data.type === "floreria:height" && e.data.height > 0) {
      frame.style.minHeight = "0";
      frame.style.height = e.data.height + "px";
    }
    if (e.data.type === "floreria:navigate") {
      var top = frame.getBoundingClientRect().top;
      if (top < 0) window.scrollBy({ top: top - 16, behavior: "smooth" });
    }
  });
})();
