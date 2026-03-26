
import React, { useState } from "react";
import Dashboard from "./components/Dashboard";
import Simulation from "./components/Simulation";
import WorldNews from "./components/WorldNews";
import "./App.css";

function App() {
  const [isDarkMode, setIsDarkMode] = useState(true);

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
    document.documentElement.setAttribute('data-theme', !isDarkMode ? 'light' : 'dark');
  };

  return (
    <div className="app" data-theme={isDarkMode ? 'dark' : 'light'}>
      <header>
        <div className="header-content">
          <div>
            <h1>🌍 Geo-Economic Crisis Predictor</h1>
            <p>Predict economic impacts of global crises on commodities and markets</p>
          </div>
          <button className="theme-toggle" onClick={toggleTheme} title="Toggle Dark/Light Mode">
            {isDarkMode ? '☀️ Light Mode' : '🌙 Dark Mode'}
          </button>
        </div>
      </header>
      <main>
        <WorldNews isDarkMode={isDarkMode} />
        <Dashboard isDarkMode={isDarkMode} />
        <Simulation isDarkMode={isDarkMode} />
      </main>
    </div>
  );
}

export default App;