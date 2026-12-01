"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

// Dentro del iframe: avisa a la página de la florería la altura del contenido (para que no haya doble scroll)
// y cuándo cambia de pantalla (para que suba al inicio del bloque).
export default function EmbedBridge() {
  const pathname = usePathname();

  useEffect(() => {
    if (window.parent === window) return;
    // Se mide la caja del <html> (no scrollHeight, que nunca baja de la altura del iframe y no dejaría encogerlo).
    const send = () =>
      window.parent.postMessage(
        { type: "floreria:height", height: Math.ceil(document.documentElement.getBoundingClientRect().height) },
        "*",
      );
    send();
    const ro = new ResizeObserver(send);
    ro.observe(document.documentElement);
    ro.observe(document.body);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (window.parent !== window) window.parent.postMessage({ type: "floreria:navigate", path: pathname }, "*");
  }, [pathname]);

  return null;
}
