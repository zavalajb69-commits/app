import { trackOrder } from "../actions";

export const metadata = { title: "Rastrear pedido" };

export default function Page() {
  return (
    <div className="mx-auto max-w-md space-y-4">
      <h1 className="text-2xl font-bold">Rastrear mi pedido</h1>
      <form action={trackOrder} className="card space-y-4">
        <div>
          <label className="label" htmlFor="code">Número de pedido</label>
          <input id="code" name="code" className="input font-mono uppercase tracking-widest" placeholder="ABCD-2345" autoComplete="off" required />
          <p className="mt-1 text-xs muted">Viene en tu confirmación. También puedes escanear el QR del pedido.</p>
        </div>
        <button className="btn w-full">Buscar</button>
      </form>
    </div>
  );
}
