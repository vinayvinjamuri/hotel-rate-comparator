import { useState } from "react";
import type { FormEvent } from "react";
import "./App.css";

type Hotel = { hotelId: string; name: string; price: number; supplier: string };
const API = import.meta.env.VITE_API_URL ?? "http://localhost:4000";

export default function App() {
  const [city, setCity] = useState("Hyderabad");
  const [checkIn, setCheckIn] = useState("2027-01-10");
  const [checkOut, setCheckOut] = useState("2027-01-12");
  const [hotel, setHotel] = useState<Hotel | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [workflowId, setWorkflowId] = useState("");

  async function search(event: FormEvent) {
    event.preventDefault();
    setLoading(true); setError(""); setHotel(null); setWorkflowId("");
    try {
      const start = await fetch(`${API}/api/search-hotels`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ city, checkIn, checkOut })
      });
      const started = await start.json();
      if (!start.ok) throw new Error(started.error ?? "Could not start search");
      setWorkflowId(started.workflowId);
      const response = await fetch(`${API}/api/search-hotels/${started.workflowId}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Search failed");
      setHotel(data.hotel);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to search hotels");
    } finally { setLoading(false); setWorkflowId(""); }
  }

  async function cancel() {
    if (!workflowId) return;
    try { await fetch(`${API}/api/search-hotels/${workflowId}`, { method: "DELETE" }); }
    finally { setLoading(false); setWorkflowId(""); setError("Search cancellation requested."); }
  }

  return <main className="page">
    <header><div className="brand-mark">H</div><div><p className="eyebrow">SMART HOTEL SEARCH</p><h1>Find your best stay.</h1></div></header>
    <section className="hero">
      <div className="intro"><span className="tag">COMPARE. SAVE. STAY.</span><h2>One search.<br/><em>Better hotel rates.</em></h2><p>We compare offers from two hotel suppliers and surface the lowest available rate.</p></div>
      <form className="search-card" onSubmit={search}>
        <label>Destination<input value={city} onChange={e=>setCity(e.target.value)} placeholder="Enter city" required minLength={2}/></label>
        <div className="dates">
          <label>Check-in<input type="date" value={checkIn} onChange={e=>setCheckIn(e.target.value)} required/></label>
          <label>Check-out<input type="date" value={checkOut} onChange={e=>setCheckOut(e.target.value)} min={checkIn} required/></label>
        </div>
        <button disabled={loading}>{loading ? "Comparing supplier rates..." : "Search best rate"} <span>↗</span></button>
        {loading && <button type="button" className="cancel" onClick={cancel}>Cancel search</button>}
      </form>
    </section>
    {loading && <section className="status"><div className="spinner"/><div><b>Checking both suppliers</b><p>Temporal is coordinating the search. This can take a few seconds.</p></div></section>}
    {error && <section className="message error">{error}</section>}
    {hotel && <section className="result"><div><span className="tag">LOWEST AVAILABLE RATE</span><h2>{hotel.name}</h2><p>{city} · {hotel.supplier} · {hotel.hotelId}</p></div><div className="price"><small>Per night</small><strong>₹{hotel.price.toLocaleString("en-IN")}</strong></div></section>}
    <footer>Powered by Temporal Workflows <span>·</span> Supplier A + Supplier B</footer>
  </main>;
}
