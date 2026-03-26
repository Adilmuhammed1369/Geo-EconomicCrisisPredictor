import React, { useEffect, useState } from "react";
import axios from "axios";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const API = "http://127.0.0.1:8001";

function PredictionCard({ data, isDarkMode = true }) {
  const [charts, setCharts] = useState({});
  const [loading, setLoading] = useState(false);

  // Trading colors
  const colors = {
    green: '#22c55e',
    red: '#ef4444',
    gridLight: '#e5e7eb',
    gridDark: 'rgba(0, 255, 255, 0.1)',
    textLight: '#111827',
    textDark: '#e0e0e0'
  };

  useEffect(() => {
    const fetchCharts = async () => {
      if (!data || Object.keys(data).length === 0) {
        setCharts({});
        setLoading(false);
        return;
      }

      setLoading(true);
      setCharts({}); // Clear previous charts

      const newCharts = {};
      for (const [product, info] of Object.entries(data)) {
        if (info.ticker && info.ticker !== "None") {
          try {
            console.log(`Fetching data for ${product} with ticker ${info.ticker}`);
            const res = await axios.get(`${API}/market/${info.ticker}`);
            newCharts[product] = res.data.data.slice(-30); // Last 30 days
            console.log(`Fetched ${res.data.data.length} data points for ${product}`);
          } catch (e) {
            console.log(`No data for ${product}:`, e.message);
          }
        }
      }
      setCharts(newCharts);
      setLoading(false);
    };

    fetchCharts();
  }, [data]); // This will run whenever data changes

  const getLineColor = (info, chartData=[]) => {
    if (!info) return colors.green;

    // Demand-based text detection path (market signal style).
    const trend = (info.trend || '').toLowerCase();
    if (trend.includes('demand') && (trend.includes('increase') || trend.includes('rise') || trend.includes('up') || trend.includes('gain'))) {
      return colors.green;
    }
    if (trend.includes('demand') && (trend.includes('decrease') || trend.includes('drop') || trend.includes('fall') || trend.includes('down'))) {
      return colors.red;
    }

    // Fallback based on generic movement terms.
    if (trend.includes('increase') || trend.includes('rise') || trend.includes('up') || trend.includes('bull')) {
      return colors.green;
    }
    if (trend.includes('decrease') || trend.includes('drop') || trend.includes('fall') || trend.includes('bear')) {
      return colors.red;
    }

    // Final fallback: if chart data is available, leverage actual close movement.
    if (chartData.length > 1) {
      const first = Number(chartData[0]?.close) || 0;
      const last = Number(chartData[chartData.length - 1]?.close) || 0;
      if (last > first) return colors.green;
      if (last < first) return colors.red;
    }

    return colors.green;
  };

  return (
    <div className={`prediction-card ${isDarkMode ? 'dark-mode' : 'light-mode'}`}>
      <h2>📊 Impact Prediction & Market Trends</h2>
      {loading && <p className="loading">Loading market data...</p>}
      {(!data || Object.keys(data).length === 0) ? (
        <p>No prediction data available. Click "Analyze Impact" on a news item to see results.</p>
      ) : (
        Object.entries(data).map(([product, info], index) => (
          <div key={`${product}-${index}`} className="product-impact">
            <h3>{product}</h3>
            <p><strong>Predicted Trend:</strong> 
              <span style={{ color: getLineColor(info), marginLeft: '0.5rem', fontWeight: 'bold' }}>
                {info.trend}
              </span>
            </p>
            {charts[product] && (
              <div className="chart-container">
                <h4>Recent Price Trend (Last 30 Days)</h4>
                <ResponsiveContainer width="100%" height={200}>
                  <LineChart data={charts[product]}>
                    <CartesianGrid 
                      strokeDasharray="3 3" 
                      stroke={isDarkMode ? colors.gridDark : colors.gridLight}
                    />
                    <XAxis 
                      dataKey="date" 
                      stroke={isDarkMode ? colors.textDark : colors.textLight}
                    />
                    <YAxis 
                      stroke={isDarkMode ? colors.textDark : colors.textLight}
                    />
                    <Tooltip 
                      contentStyle={{
                        backgroundColor: isDarkMode ? '#1a1a2e' : '#ffffff',
                        border: `1px solid ${isDarkMode ? '#00ffff' : '#dc2626'}`,
                        borderRadius: '8px',
                        color: isDarkMode ? colors.textDark : colors.textLight
                      }}
                      cursor={{ stroke: isDarkMode ? colors.green : colors.red }}
                    />
                    <Legend 
                      wrapperStyle={{ color: isDarkMode ? colors.textDark : colors.textLight }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="close" 
                      stroke={getLineColor(info, charts[product] || [])}
                      strokeWidth={3}
                      dot={{ fill: getLineColor(info, charts[product] || []), r: 4 }}
                      activeDot={{ r: 6 }}
                      isAnimationActive={true}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
}

export default PredictionCard;
