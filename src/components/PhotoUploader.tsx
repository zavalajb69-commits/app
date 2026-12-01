"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { deletePhoto, uploadPhoto } from "@/app/actions";

// Reduce la foto en el navegador (máx. 1400 px, JPEG) para que suba rápido desde el celular.
async function shrink(file: File): Promise<Blob> {
  const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, 1400 / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bmp.width * scale);
  canvas.height = Math.round(bmp.height * scale);
  canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("No se pudo procesar la foto"))), "image/jpeg", 0.85),
  );
}

export default function PhotoUploader({ productId, hasPhoto }: { productId: string; hasPhoto: boolean }) {
  const input = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<{ error?: string; ok?: string }>();

  function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setMsg(undefined);
    start(async () => {
      try {
        const blob = await shrink(file);
        const fd = new FormData();
        fd.append("productId", productId);
        fd.append("photo", new File([blob], `${productId}.jpg`, { type: "image/jpeg" }));
        const res = await uploadPhoto(fd);
        setMsg(res ?? {});
        router.refresh();
      } catch {
        setMsg({ error: "No se pudo leer la foto. Prueba con otra (JPG o PNG)." });
      }
    });
  }

  return (
    <div className="space-y-2">
      <input ref={input} type="file" accept="image/*" className="hidden" onChange={onPick} aria-label="Elegir foto" />
      <div className="flex gap-2">
        <button type="button" className="btn min-h-10 flex-1 whitespace-nowrap px-3 text-sm" disabled={pending} onClick={() => input.current?.click()}>
          {pending ? "Subiendo…" : hasPhoto ? "Cambiar foto" : "Subir foto"}
        </button>
        {hasPhoto && (
          <button
            type="button"
            className="btn-ghost min-h-10 px-3 text-sm"
            disabled={pending}
            onClick={() =>
              start(async () => {
                const fd = new FormData();
                fd.append("productId", productId);
                await deletePhoto(fd);
                setMsg({ ok: "Foto quitada" });
                router.refresh();
              })
            }
          >
            Quitar
          </button>
        )}
      </div>
      {msg?.error && <p className="error">{msg.error}</p>}
      {msg?.ok && <p className="text-xs text-brand-700 dark:text-brand-400">{msg.ok}</p>}
    </div>
  );
}
