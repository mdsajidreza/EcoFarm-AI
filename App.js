import React, { useState } from "react";

// Change this to your deployed API later (Render URL):
const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000/predict";
const METRICS_URL = process.env.REACT_APP_METRICS_URL || "http://localhost:5000/metrics";

export default function App() {
  const [form, setForm] = useState({
    state: "Madhya Pradesh",
    soil_type: "Loamy",
    season: "Kharif",
    ph: 6.8,
    nitrogen: 0.35,
    rainfall_mm: 120,
    temp_c: 28,
  });
  const [recs, setRecs] = useState([]);
  const [metrics, setMetrics] = useState(null);

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: name === "soil_type" || name === "season" || name === "state" ? value : Number(value) }));
  };

  const submit = async () => {
    const res = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    setRecs(data.recommendations || []);
  };

  const loadMetrics = async () => {
    const res = await fetch(METRICS_URL);
    const data = await res.json();
    setMetrics(data);
  };

  React.useEffect(() => {
    loadMetrics();
  }, []);

  return (
    <div style={{ fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, Arial", background: "#f7fafc", minHeight: "100vh" }}>
      <div style={{ maxWidth: 900, margin: "0 auto", padding: 16 }}>
        <div style={{ background: "#fff", borderRadius: 16, padding: 20, marginTop: 24, boxShadow: "0 10px 30px rgba(0,0,0,0.06)" }}>
          <h2>🌱 EcoFarm AI – Crop Recommendation</h2>
          <p style={{ color: "#666" }}>Enter basic soil & climate info to get top-3 crops with success probability.</p>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12 }}>
            <div>
              <label>State</label>
              <input name="state" value={form.state} onChange={onChange} style={inp}/>
            </div>
            <div>
              <label>Soil Type</label>
              <select name="soil_type" value={form.soil_type} onChange={onChange} style={inp}>
                <option>Loamy</option><option>Clay</option><option>Sandy</option>
                <option>Silty</option><option>Black</option><option>Red</option>
              </select>
            </div>
            <div>
              <label>Season</label>
              <select name="season" value={form.season} onChange={onChange} style={inp}>
                <option>Kharif</option><option>Rabi</option><option>Zaid</option>
              </select>
            </div>
            <div>
              <label>pH</label>
              <input type="number" step="0.1" name="ph" value={form.ph} onChange={onChange} style={inp}/>
            </div>
            <div>
              <label>Nitrogen (fraction)</label>
              <input type="number" step="0.01" name="nitrogen" value={form.nitrogen} onChange={onChange} style={inp}/>
            </div>
            <div>
              <label>Rainfall (mm)</label>
              <input type="number" step="1" name="rainfall_mm" value={form.rainfall_mm} onChange={onChange} style={inp}/>
            </div>
            <div>
              <label>Temperature (°C)</label>
              <input type="number" step="0.1" name="temp_c" value={form.temp_c} onChange={onChange} style={inp}/>
            </div>
          </div>

          <button onClick={submit} style={btn}>Recommend Crops</button>
        </div>

        <div style={{ background: "#fff", borderRadius: 16, padding: 20, marginTop: 16, boxShadow: "0 10px 30px rgba(0,0,0,0.06)" }}>
          <h3>Results</h3>
          {recs.length === 0 ? (
            <div style={pillMuted}>No results yet. Submit the form above.</div>
          ) : (
            recs.map((r, i) => (
              <div key={i} style={pill}><b>{r.crop}</b> – Success: {(r.success_prob*100).toFixed(1)}%</div>
            ))
          )}
        </div>

        <div style={{ background: "#fff", borderRadius: 16, padding: 20, marginTop: 16, boxShadow: "0 10px 30px rgba(0,0,0,0.06)" }}>
          <h3>Model Info</h3>
          {!metrics ? (
            <div style={pillMuted}>Loading...</div>
          ) : (
            <div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 10 }}>
                <div style={pill}><b>Accuracy</b><br/>{metrics.accuracy}</div>
                <div style={pill}><b>Macro F1</b><br/>{metrics.macro_f1}</div>
                <div style={pill}><b>Top-3 Acc</b><br/>{metrics.top3_accuracy ?? "—"}</div>
              </div>
              <p style={{ color: "#666" }}>
                Classes: <code>{(metrics.classes||[]).join(", ")}</code>
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const inp = { width: "100%", padding: "10px 12px", border: "1px solid #ddd", borderRadius: 10, boxSizing: "border-box" };
const btn = { marginTop: 14, padding: "10px 14px", background: "#2f6fed", color: "#fff", border: 0, borderRadius: 10, cursor: "pointer" };
const pill = { padding: "10px 12px", borderRadius: 12, background: "#f1f5ff", border: "1px solid #dbe5ff", marginBottom: 8 };
const pillMuted = { padding: "10px 12px", borderRadius: 12, background: "#f3f4f6", border: "1px solid #e5e7eb", color: "#666" };
