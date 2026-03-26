import React, { useEffect, useState } from "react";
import axios from "axios";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const API = "http://127.0.0.1:8001";

function GlobalCrises() {
  const [marketData, setMarketData] = useState({});
  const [crisesData, setCrisesData] = useState([]);
  const [selectedCommodity, setSelectedCommodity] = useState("CL=F");

  const commodities = [
    { symbol: "CL=F", name: "Crude Oil", category: "Energy" },
    { symbol: "GC=F", name: "Gold", category: "Precious Metals" },
    { symbol: "ZW=F", name: "Wheat", category: "Agriculture" },
    { symbol: "AAPL", name: "Apple (Tech)", category: "Technology" },
    { symbol: "PFE", name: "Pfizer (Pharma)", category: "Healthcare" },
    { symbol: "BA", name: "Boeing (Aerospace)", category: "Industrial" }
  ];

  const currentCrises = [
    {
      type: "War/Conflict",
      location: "Ukraine-Russia",
      impact: "Oil prices +15%, Wheat prices +20%, Gold safe haven +5%",
      commodities: ["CL=F", "ZW=F", "GC=F"]
    },
    {
      type: "Natural Disaster",
      location: "Middle East",
      impact: "Oil supply disruption, Electronics chain affected",
      commodities: ["CL=F", "AAPL", "TSM"]
    },
    {
      type: "Economic Crisis",
      location: "Global",
      impact: "Gold demand up, Tech stocks volatile",
      commodities: ["GC=F", "AAPL", "BA"]
    }
  ];

  useEffect(() => {
    fetchMarketData(selectedCommodity);
    setCrisesData(currentCrises);
  }, [selectedCommodity]);

  const fetchMarketData = (symbol) => {
    axios.get(`${API}/market/${symbol}`)
      .then((res) => {
        setMarketData(prev => ({ ...prev, [symbol]: res.data.data }));
      })
      .catch((err) => console.log("Market data error:", err));
  };

  const getCurrentPrice = (symbol) => {
    if (marketData[symbol] && marketData[symbol].length > 0) {
      return marketData[symbol][marketData[symbol].length - 1].close.toFixed(2);
    }
    return "Loading...";
  };

  const getPriceChange = (symbol) => {
    if (marketData[symbol] && marketData[symbol].length > 1) {
      const latest = marketData[symbol][marketData[symbol].length - 1].close;
      const previous = marketData[symbol][marketData[symbol].length - 2].close;
      const change = ((latest - previous) / previous * 100).toFixed(2);
      return change > 0 ? `+${change}%` : `${change}%`;
    }
    return "0.00%";
  };

  return (
    <div className="global-crises">
      <h2>🌍 Current Global Crises & Market Impact</h2>
      <p>Real-time analysis of ongoing crises and their effects on global markets</p>

      {/* Market Overview */}
      <div className="market-overview">
        <h3>📈 Real-Time Market Trends</h3>
        <div className="commodity-selector">
          <label>Select Commodity: </label>
          <select value={selectedCommodity} onChange={(e) => setSelectedCommodity(e.target.value)}>
            {commodities.map(c => (
              <option key={c.symbol} value={c.symbol}>
                {c.name} ({c.category})
              </option>
            ))}
          </select>
        </div>

        <div className="price-display">
          <div className="current-price">
            <span className="price">${getCurrentPrice(selectedCommodity)}</span>
            <span className={`change ${getPriceChange(selectedCommodity).startsWith('+') ? 'positive' : 'negative'}`}>
              {getPriceChange(selectedCommodity)}
            </span>
          </div>
        </div>

        {marketData[selectedCommodity] && (
          <div className="market-chart">
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={marketData[selectedCommodity]}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="close" stroke="#00ffff" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Current Crises */}
      <div className="crises-list">
        <h3>⚠️ Active Global Crises</h3>
        {crisesData.map((crisis, index) => (
          <div key={index} className="crisis-card">
            <div className="crisis-header">
              <h4>{crisis.type}</h4>
              <span className="location">{crisis.location}</span>
            </div>
            <p className="impact">{crisis.impact}</p>
            <div className="affected-commodities">
              <strong>Affected Commodities:</strong>
              {crisis.commodities.map(symbol => {
                const commodity = commodities.find(c => c.symbol === symbol);
                return (
                  <span key={symbol} className="commodity-tag">
                    {commodity ? commodity.name : symbol}
                  </span>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Market Impact Summary */}
      <div className="impact-summary">
        <h3>📊 Current Market Impact Summary</h3>
        <div className="impact-grid">
          <div className="impact-item">
            <h4>Energy Sector</h4>
            <p>Oil prices volatile due to Middle East tensions</p>
            <span className="trend">📈 Rising</span>
          </div>
          <div className="impact-item">
            <h4>Agriculture</h4>
            <p>Wheat and grain prices affected by Ukraine conflict</p>
            <span className="trend">📈 Rising</span>
          </div>
          <div className="impact-item">
            <h4>Precious Metals</h4>
            <p>Gold demand up as safe haven asset</p>
            <span className="trend">📈 Rising</span>
          </div>
          <div className="impact-item">
            <h4>Technology</h4>
            <p>Supply chain disruptions from global events</p>
            <span className="trend">📉 Volatile</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default GlobalCrises;