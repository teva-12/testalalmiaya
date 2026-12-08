import { useEffect, useMemo, useState, type ReactNode } from "react";
import { tr } from "../../i18n";

/** Interactive mock-ups of the five solutions. Pure front-end: nothing here talks to the server. */

const money = (n: number) => `${n.toLocaleString("en-US")} EGP`;
const MENU = [
  { id: 1, name: "Espresso", price: 45 }, { id: 2, name: "Cappuccino", price: 60 }, { id: 3, name: "Cheesecake", price: 85 },
  { id: 4, name: "Club sandwich", price: 120 }, { id: 5, name: "Fresh orange", price: 55 }, { id: 6, name: "Iced latte", price: 70 },
];
type Cart = Record<number, number>;
const cartTotal = (c: Cart) => MENU.reduce((s, m) => s + (c[m.id] ?? 0) * m.price, 0);
const cartCount = (c: Cart) => Object.values(c).reduce((s, n) => s + n, 0);

function Frame({ label, children }: { label: string; children: ReactNode }) {
  return <div className="mock" role="group" aria-label={label}><div className="mock-bar"><i /><i /><i /><span>{label}</span></div><div className="mock-body">{children}</div></div>;
}

function MenuGrid({ cart, onAdd }: { cart: Cart; onAdd: (id: number) => void }) {
  return <div className="mock-items">{MENU.map((m) => (
    <button key={m.id} type="button" className="mock-item" onClick={() => onAdd(m.id)}>
      <strong>{m.name}</strong><span>{money(m.price)}</span>{cart[m.id] ? <em>×{cart[m.id]}</em> : null}
    </button>))}</div>;
}

function CartList({ cart, onClear }: { cart: Cart; onClear: () => void }) {
  const lines = MENU.filter((m) => cart[m.id]);
  return (
    <div className="mock-cart">
      {lines.length === 0 ? <p className="muted small">Tap an item to start an order.</p> : lines.map((m) => <div key={m.id} className="row between small"><span>{m.name} ×{cart[m.id]}</span><span>{money(m.price * cart[m.id])}</span></div>)}
      <div className="row between"><strong>{tr("Total")}</strong><strong>{money(cartTotal(cart))}</strong></div>
      <button type="button" className="btn ghost sm" onClick={onClear} disabled={lines.length === 0}>{tr("Clear")}</button>
    </div>
  );
}

export function PosDemo() {
  const [cart, setCart] = useState<Cart>({});
  const [paid, setPaid] = useState<number | null>(null);
  const add = (id: number) => { setPaid(null); setCart((c) => ({ ...c, [id]: (c[id] ?? 0) + 1 })); };
  return (
    <Frame label="Cashier screen">
      <div className="mock-split">
        <MenuGrid cart={cart} onAdd={add} />
        <div className="stack sm">
          <CartList cart={cart} onClear={() => setCart({})} />
          <button type="button" className="btn gold" disabled={cartCount(cart) === 0} onClick={() => { setPaid(cartTotal(cart)); setCart({}); }}>Charge</button>
          {paid !== null && <div className="alert ok" role="status">Paid {money(paid)} — receipt printed, stock updated.</div>}
        </div>
      </div>
    </Frame>
  );
}

export function WebsiteDemo() {
  const [page, setPage] = useState<"Home" | "Menu" | "Contact">("Home");
  const [sent, setSent] = useState(false);
  return (
    <Frame label="your-restaurant.com">
      <div className="mock-site">
        <nav className="row" aria-label="Demo site">{(["Home", "Menu", "Contact"] as const).map((p) => <button key={p} type="button" className={`tab ${page === p ? "on" : ""}`} aria-pressed={page === p} onClick={() => { setPage(p); setSent(false); }}>{p}</button>)}</nav>
        {page === "Home" && <div className="mock-hero"><h3>Fresh food, made daily</h3><p className="muted small">Open every day 9am – 1am. Order online or visit us.</p><button type="button" className="btn gold sm" onClick={() => setPage("Menu")}>See the menu</button></div>}
        {page === "Menu" && <ul className="mock-list">{MENU.map((m) => <li key={m.id} className="row between"><span>{m.name}</span><strong>{money(m.price)}</strong></li>)}</ul>}
        {page === "Contact" && (sent ? <div className="alert ok" role="status">Thanks! We will call you back shortly.</div> : <form className="stack sm" onSubmit={(e) => { e.preventDefault(); setSent(true); }}><input className="input" placeholder={tr("Your name")} aria-label={tr("Your name")} required /><input className="input" placeholder={tr("Phone")} aria-label={tr("Phone")} required /><button className="btn gold sm">{tr("Send")}</button></form>)}
      </div>
    </Frame>
  );
}

export function MobileAppDemo() {
  const [cart, setCart] = useState<Cart>({});
  const [placed, setPlaced] = useState(false);
  return (
    <div className="phone" role="group" aria-label="Customer mobile app">
      <div className="phone-top">Al-Alamia Café</div>
      {placed ? <div className="stack sm" style={{ padding: "1rem" }}><div className="alert ok" role="status">Order placed! Estimated 15 minutes.</div><button type="button" className="btn ghost sm" onClick={() => { setPlaced(false); setCart({}); }}>New order</button></div> : <>
        <div style={{ padding: ".75rem" }}><MenuGrid cart={cart} onAdd={(id) => setCart((c) => ({ ...c, [id]: (c[id] ?? 0) + 1 }))} /></div>
        <div className="phone-bar"><span>{cartCount(cart)} items · {money(cartTotal(cart))}</span><button type="button" className="btn gold sm" disabled={cartCount(cart) === 0} onClick={() => setPlaced(true)}>Order</button></div></>}
    </div>
  );
}

interface LiveOrder { n: number; from: "Website" | "Mobile app" | "Phone"; total: number; status: "New" | "Preparing" | "Ready" }
export function OrderSyncDemo() {
  const [orders, setOrders] = useState<LiveOrder[]>([]);
  const [seq, setSeq] = useState(1);
  const simulate = (from: LiveOrder["from"]) => { setOrders((o) => [{ n: seq, from, total: 80 + ((seq * 37) % 220), status: "New" as const }, ...o].slice(0, 6)); setSeq((s) => s + 1); };
  const advance = (n: number) => setOrders((o) => o.map((x) => (x.n === n ? { ...x, status: x.status === "New" ? "Preparing" : "Ready" } : x)));
  return (
    <Frame label="Orders on the cashier screen">
      <div className="stack sm">
        <div className="row"><span className="muted small">Simulate an order from:</span>{(["Website", "Mobile app", "Phone"] as const).map((f) => <button key={f} type="button" className="btn ghost sm" onClick={() => simulate(f)}>{f}</button>)}</div>
        {orders.length === 0 ? <p className="muted small">No orders yet. Try one of the buttons above.</p> : <ul className="mock-list">{orders.map((o) => (
          <li key={o.n} className="row between"><span>#{o.n} · {o.from} · {money(o.total)}</span>
            {o.status === "Ready" ? <span className="badge ok">Ready</span> : <button type="button" className="btn sm" onClick={() => advance(o.n)}>{o.status === "New" ? tr("Accept") : "Mark ready"}</button>}</li>))}</ul>}
      </div>
    </Frame>
  );
}

const STAFF = ["Mona", "Karim", "Salma", "Omar"];
export function AttendanceDemo() {
  const [state, setState] = useState<Record<string, number | null>>({});
  const [minutes, setMinutes] = useState<Record<string, number>>({});
  const [tick, setTick] = useState(0);
  useEffect(() => { const t = setInterval(() => setTick((x) => x + 1), 1000); return () => clearInterval(t); }, []);
  const toggle = (name: string) => {
    if (state[name] != null) { const spent = Math.max(1, Math.round((tick - (state[name] as number)) / 1) ); setMinutes((m) => ({ ...m, [name]: (m[name] ?? 0) + spent })); setState((s) => ({ ...s, [name]: null })); }
    else setState((s) => ({ ...s, [name]: tick }));
  };
  const present = useMemo(() => STAFF.filter((n) => state[n] != null).length, [state]);
  return (
    <Frame label="Attendance — remote view for the owner">
      <div className="stack sm">
        <div className="row between"><strong>{present} of {STAFF.length} on shift</strong><span className="muted small">1 demo second = 1 minute</span></div>
        <ul className="mock-list">{STAFF.map((n) => (
          <li key={n} className="row between"><span>{n} {state[n] != null ? <span className="badge ok">On shift · {tick - (state[n] as number)} min</span> : <span className="badge">Off</span>}<span className="muted small"> · today {minutes[n] ?? 0} min</span></span>
            <button type="button" className="btn sm ghost" onClick={() => toggle(n)}>{state[n] != null ? "Check out" : "Check in"}</button></li>))}</ul>
      </div>
    </Frame>
  );
}

const DEMOS: Record<string, () => JSX.Element> = { pos: PosDemo, website: WebsiteDemo, "mobile-app": MobileAppDemo, "order-sync": OrderSyncDemo, attendance: AttendanceDemo };
export const hasDemo = (slug: string) => slug in DEMOS;
export function SolutionDemo({ slug }: { slug: string }) { const D = DEMOS[slug]; return D ? <D /> : null; }
