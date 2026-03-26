
import React, { useState } from "react";
import axios from "axios";
import PredictionCard from "./PredictionCard";

const API = "http://127.0.0.1:8001";

function Simulation({ isDarkMode = true }) {
  const [country, setCountry] = useState("India");
  const [event, setEvent] = useState("war");
  const [result, setResult] = useState(null);

  const handlePredict = () => {
    console.log('Running simulation for:', country, event);
    axios
      .get(`${API}/simulate?country=${country}&event=${event}`)
      .then((res) => {
        console.log('Simulation result:', res.data);
        setResult(res.data);
      })
      .catch((err) => {
        console.log('Simulation error:', err);
        console.log(err);
      });
  };

  const countries = ["Russia", "India", "UAE", "USA", "China"];
  const events = [
    { value: "war", label: "War/Conflict" },
    { value: "earthquake", label: "Earthquake" },
    { value: "flood", label: "Flood/Natural Disaster" },
    { value: "trade_ban", label: "Trade Ban/Sanctions" },
    { value: "pandemic", label: "Pandemic/Health Crisis" },
    { value: "cyber_attack", label: "Cyber Attack" }
  ];

  return (
    <div className="simulation">
      <h2>🔮 Crisis Impact Simulator</h2>
      <p>Simulate economic impacts by selecting a country and crisis scenario</p>

      <div className="simulation-controls">
        <div className="control-group">
          <label>🌍 Select Country:</label>
          <select value={country} onChange={(e) => setCountry(e.target.value)}>
            {countries.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        <div className="control-group">
          <label>⚠️ Select Crisis Type:</label>
          <select value={event} onChange={(e) => setEvent(e.target.value)}>
            {events.map(e => <option key={e.value} value={e.value}>{e.label}</option>)}
          </select>
        </div>

        <button onClick={handlePredict} className="predict-btn">
          🚀 Run Simulation
        </button>
      </div>

      {result && (
        <div className="simulation-results">
          <h3>📈 Simulation Results for {country} - {events.find(e => e.value === event)?.label}</h3>
          <p className="simulation-summary" style={{ marginBottom: '1rem' }}>
            {result.message || 'Learn how this crisis may change import/export behavior and market demand.'}
          </p>

          <div className="simulation-meta" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div style={{ background: isDarkMode ? 'rgba(0, 255, 255, 0.05)' : '#f3f4f6', borderRadius: '10px', padding: '0.75rem' }}>
              <h4>Top Export Products</h4>
              <ul style={{ margin: 0, paddingLeft: '1rem', color: isDarkMode ? '#e0e0e0' : '#111827' }}>
                {(result.top_exports || []).map((item) => <li key={`exp-${item}`}>{item}</li>)}
              </ul>
            </div>
            <div style={{ background: isDarkMode ? 'rgba(0, 255, 255, 0.05)' : '#f3f4f6', borderRadius: '10px', padding: '0.75rem' }}>
              <h4>Top Import Products</h4>
              <ul style={{ margin: 0, paddingLeft: '1rem', color: isDarkMode ? '#e0e0e0' : '#111827' }}>
                {(result.top_imports || []).map((item) => <li key={`imp-${item}`}>{item}</li>)}
              </ul>
            </div>
          </div>

          <div className="recommendations" style={{ marginTop: '1rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div style={{ background: isDarkMode ? 'rgba(16, 185, 129, 0.15)' : '#dcfce7', borderRadius: '10px', padding: '0.75rem' }}>
              <h4 style={{ color: '#22c55e' }}>Buy/Long candidates</h4>
              <ul style={{ margin: 0, paddingLeft: '1rem', color: isDarkMode ? '#d1fae5' : '#065f46' }}>
                {(result.recommendation?.buy || []).length ? result.recommendation.buy.map((item) => <li key={`buy-${item}`}>{item}</li>) : <li>None currently prioritized</li>}
              </ul>
            </div>
            <div style={{ background: isDarkMode ? 'rgba(239, 68, 68, 0.15)' : '#fee2e2', borderRadius: '10px', padding: '0.75rem' }}>
              <h4 style={{ color: '#ef4444' }}>Avoid/Sell candidates</h4>
              <ul style={{ margin: 0, paddingLeft: '1rem', color: isDarkMode ? '#fca5a5' : '#991b1b' }}>
                {(result.recommendation?.avoid || []).length ? result.recommendation.avoid.map((item) => <li key={`avoid-${item}`}>{item}</li>) : <li>None currently prioritized</li>}
              </ul>
            </div>
          </div>

          <PredictionCard data={result.impact || {}} isDarkMode={isDarkMode} />

          <div className="simulation-clarification" style={{ marginTop: '1rem', padding: '1rem', borderRadius: '10px', background: isDarkMode ? 'rgba(255, 255, 255, 0.04)' : '#f8fafc', color: isDarkMode ? '#d1d5db' : '#1f2937' }}>
            <h4>📌 Simulation Interpretation</h4>
            <p>This summary reflects realistic demand and price shifts for the selected country and crisis type. Green lines represent increasing demand/price, red lines represent decreasing demand/price.</p>
            <p><strong>Buy advice:</strong> focus on high demand and safe-haven goods in the sector highlighted above.</p>
            <p><strong>Avoid:</strong> products under supply chain disruption or decreasing demand for your region.</p>
            <p><strong>Pro tip:</strong> combine these insights with local export and import priorities to keep inventory and purchasing strategy robust.</p>
          </div>
        </div>
      )}
    </div>
  );
}

export default Simulation;


