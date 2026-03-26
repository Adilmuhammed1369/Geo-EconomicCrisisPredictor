# Geo-Economic Crisis Predictor

A comprehensive web application for monitoring global economic crises, analyzing their impacts on markets, and predicting economic consequences using real-time data from multiple sources.

## 🌟 Features

- **Real-Time Crisis Monitoring**: Track current global crises and their market impacts
- **Market Data Integration**: Live commodity prices from Yahoo Finance
- **Trade Data Analysis**: Accurate trade statistics from World Bank API
- **News Aggregation**: Real-time news from NewsAPI
- **Interactive Predictions**: Simulate economic impacts of various events
- **Professional Trading UI**: Dark theme with glassmorphism effects and animations

## 🚀 Quick Start

### Prerequisites

- Python 3.8+
- Node.js 16+
- npm or yarn

### Installation

1. **Clone the repository** (if applicable) or navigate to your project directory

2. **Install Backend Dependencies**
   ```bash
   cd backend
   pip install -r requirements.txt
   ```

3. **Install Frontend Dependencies**
   ```bash
   cd my-react
   npm install
   ```

### Running the Application

1. **Start the Backend Server**
   ```bash
   cd backend
   python main.py
   ```
   The backend will start on `http://127.0.0.1:8001`

2. **Start the Frontend Server**
   ```bash
   cd my-react
   npm run dev
   ```
   The frontend will start on `http://localhost:5175`

3. **Open your browser** and navigate to `http://localhost:5175`

## 📊 API Endpoints

### Backend Endpoints (Port 8001)

- `GET /` - Health check
- `GET /news` - Get latest economic news
- `GET /market/{ticker}` - Get market data for a specific ticker (e.g., CL=F for Crude Oil)
- `GET /trade-data` - Get real trade data from World Bank
- `GET /simulate?country={country}&event={event}` - Simulate economic impact

### Supported Market Tickers

- `CL=F` - Crude Oil
- `GC=F` - Gold
- `ZW=F` - Wheat
- `AAPL` - Apple Inc.
- `PFE` - Pfizer
- `BA` - Boeing

## 🎯 How to Use

### 1. Dashboard Overview
- View real-time news about global economic events
- Filter news by event type (War/Conflict, Natural Disaster, Economic Crisis, etc.)
- Analyze the impact of specific events on different countries

### 2. Global Crises Monitoring
- Monitor current active global crises
- View real-time market trends for affected commodities
- See economic impact summaries by sector

### 3. Market Analysis
- Select different commodities from the dropdown
- View price charts and percentage changes
- Monitor how crises affect different market sectors

### 4. Crisis Simulation
- Use the simulation feature to predict economic impacts
- Input different countries and event types
- View predicted trade disruptions and economic consequences

## 🔧 Configuration

### API Keys (Optional)

The application uses free APIs where possible:

- **World Bank API**: No API key required
- **Yahoo Finance**: No API key required
- **NewsAPI**: Add your API key to `backend/main.py` for enhanced news features

To add NewsAPI key:
```python
# In backend/main.py
NEWS_API_KEY = "your_api_key_here"
```

### Environment Variables

Create a `.env` file in the backend directory:
```
NEWS_API_KEY=your_news_api_key
```

## 🏗️ Project Structure

```
├── backend/
│   ├── main.py              # FastAPI application
│   ├── requirements.txt     # Python dependencies
│   └── __pycache__/         # Python cache
├── my-react/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Dashboard.jsx      # Main dashboard
│   │   │   ├── GlobalCrises.jsx   # Crisis monitoring
│   │   │   ├── PredictionCard.jsx # Prediction display
│   │   │   ├── Simulation.jsx     # Simulation controls
│   │   │   └── index.css          # Component styles
│   │   ├── App.jsx                # Main React app
│   │   ├── main.jsx               # React entry point
│   │   └── index.css              # Global styles
│   ├── package.json               # Node dependencies
│   └── vite.config.js             # Vite configuration
└── README.md                      # This file
```

## 🛠️ Development

### Adding New Features

1. **Backend**: Add new endpoints in `backend/main.py`
2. **Frontend**: Create new components in `my-react/src/components/`
3. **Styling**: Update styles in `my-react/src/components/index.css`

### Testing APIs

Test individual endpoints:
```bash
# Test market data
curl http://127.0.0.1:8001/market/CL=F

# Test trade data
curl http://127.0.0.1:8001/trade-data

# Test news
curl http://127.0.0.1:8001/news
```

## 📈 Data Sources

- **Market Data**: Yahoo Finance (yfinance library)
- **Trade Statistics**: World Bank API (wbgapi library)
- **News**: NewsAPI (optional, with API key)
- **Economic Indicators**: Custom calculations based on real data

## 🎨 UI Features

- **Dark Trading Theme**: Professional financial application appearance
- **Glassmorphism Effects**: Modern translucent UI elements
- **Smooth Animations**: CSS transitions and keyframe animations
- **Responsive Design**: Works on desktop and mobile devices
- **Real-time Updates**: Live data fetching and display

## 🔍 Troubleshooting

### Common Issues

1. **Port Already in Use**
   ```bash
   # Kill process using port 8001
   netstat -ano | findstr :8001
   taskkill /PID <PID> /F
   ```

2. **Missing Dependencies**
   ```bash
   # Backend
   cd backend && pip install -r requirements.txt

   # Frontend
   cd my-react && npm install
   ```

3. **API Connection Issues**
   - Check if backend is running on port 8001
   - Verify firewall settings
   - Check console for CORS errors

### Debug Mode

Run backend with reload:
```bash
cd backend
uvicorn main:app --reload --host 127.0.0.1 --port 8001
```

## 📝 License

This project is for educational and demonstration purposes.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📞 Support

For issues or questions:
1. Check the troubleshooting section
2. Verify all dependencies are installed
3. Ensure both backend and frontend are running
4. Check browser console for errors

---

**Note**: This application uses real financial data and should not be used for actual trading decisions without proper verification and professional advice.