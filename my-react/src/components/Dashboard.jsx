

import React, { useEffect, useState } from "react";
import axios from "axios";
import PredictionCard from "./PredictionCard";

const API = "http://127.0.0.1:8001";

function Dashboard({ isDarkMode }) {
  const [conflicts, setConflicts] = useState([]);
  const [prediction, setPrediction] = useState(null);
  const [selectedEvent, setSelectedEvent] = useState("war");
  const [analyzing, setAnalyzing] = useState(false);

  useEffect(() => {
    fetchConflicts(selectedEvent);
  }, [selectedEvent]);

  const fetchConflicts = (event) => {
    axios.get(`${API}/conflicts/${event}`).then((res) => {
      setConflicts(res.data);
    }).catch(() => setConflicts([]));
  };

  const handleClick = (country, event) => {
    console.log(`Analyzing impact for ${country} with event ${event}`);
    setAnalyzing(true);
    setPrediction(null); // Clear previous prediction
    axios
      .get(`${API}/predict?country=${country}&event=${event}`)
      .then((res) => {
        console.log('Prediction received:', res.data);
        setPrediction(res.data);
        setAnalyzing(false);
      })
      .catch((err) => {
        console.error('Error fetching prediction:', err);
        setPrediction(null);
        setAnalyzing(false);
      });
  };

  return (
    <div className="dashboard">
      <h2>📰 Live Global Events</h2>
      <div className="event-selector">
        <label>Select Event Type: </label>
        <select value={selectedEvent} onChange={(e) => setSelectedEvent(e.target.value)}>
          <option value="war">War</option>
          <option value="earthquake">Earthquake</option>
          <option value="flood">Flood</option>
          <option value="pandemic">Pandemic</option>
          <option value="cyber">Cyber Attack</option>
        </select>
      </div>
      <div className="conflicts-list">
        {conflicts.length > 0 ? (
          conflicts.map((c, i) => (
            <div key={i} className="conflict-item">
              <p><strong>{c.title}</strong></p>
              <button onClick={() => handleClick(c.country, selectedEvent)} disabled={analyzing}>
                {analyzing ? "Analyzing..." : "Analyze Impact"}
              </button>
            </div>
          ))
        ) : (
          <p>No recent {selectedEvent} events found.</p>
        )}
      </div>

      {prediction && <PredictionCard data={prediction} isDarkMode={isDarkMode} />}
    </div>
  );
}

export default Dashboard;