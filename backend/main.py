

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import requests
import yfinance as yf
import pandas as pd
from datetime import datetime, timedelta
import wbgapi as wb

from contextlib import asynccontextmanager


@asynccontextmanager
async def lifespan(app: FastAPI):
    print("FastAPI backend started and ready at http://127.0.0.1:8000")
    yield


app = FastAPI(lifespan=lifespan)

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

NEWS_API_KEY = "f31d0b1a54f04894a54741b189a43470"

# 🔹 REAL TRADE DATA FROM WORLD BANK API
def get_real_trade_data(country_code, year=2022):
    """Fetch real trade data from World Bank API"""
    try:
        # Get exports and imports as % of GDP
        exports_pct = wb.data.get('NE.EXP.GNFS.ZS', country_code, year)
        imports_pct = wb.data.get('NE.IMP.GNFS.ZS', country_code, year)

        # Get total trade value
        exports_value = wb.data.get('NE.EXP.GNFS.CD', country_code, year)
        imports_value = wb.data.get('NE.IMP.GNFS.CD', country_code, year)

        return {
            'exports_pct_gdp': exports_pct.iloc[0, 0] if not exports_pct.empty else 0,
            'imports_pct_gdp': imports_pct.iloc[0, 0] if not imports_pct.empty else 0,
            'exports_value': exports_value.iloc[0, 0] if not exports_value.empty else 0,
            'imports_value': imports_value.iloc[0, 0] if not imports_value.empty else 0
        }
    except Exception as e:
        print(f"Error fetching World Bank data for {country_code}: {e}")
        return None

# Country codes mapping
country_codes = {
    "Russia": "RUS",
    "India": "IND",
    "UAE": "ARE",
    "USA": "USA",
    "China": "CHN"
}

# 🔹 ENHANCED TRADE DATA WITH REAL ELEMENTS
trade_data = {
    "Russia": {
        "code": "RUS",
        "exports": [
            {"name": "Crude Oil", "share": 25, "ticker": "CL=F", "category": "energy"},
            {"name": "Natural Gas", "share": 15, "ticker": "NG=F", "category": "energy"},
            {"name": "Wheat", "share": 8, "ticker": "ZW=F", "category": "agriculture"},
            {"name": "Fertilizers", "share": 6, "ticker": "None", "category": "chemicals"}
        ],
        "imports": [
            {"name": "Electronics", "share": 12, "ticker": "AAPL", "category": "technology"},
            {"name": "Machinery", "share": 10, "ticker": "CAT", "category": "industrial"},
            {"name": "Pharmaceuticals", "share": 5, "ticker": "PFE", "category": "healthcare"}
        ]
    },
    "India": {
        "code": "IND",
        "exports": [
            {"name": "Pharmaceuticals", "share": 8, "ticker": "PFE", "category": "healthcare"},
            {"name": "Rice", "share": 6, "ticker": "ZW=F", "category": "agriculture"},
            {"name": "Tea", "share": 4, "ticker": "FCE.A", "category": "agriculture"},
            {"name": "IT Services", "share": 10, "ticker": "INFY.NS", "category": "technology"}
        ],
        "imports": [
            {"name": "Crude Oil", "share": 20, "ticker": "CL=F", "category": "energy"},
            {"name": "Gold", "share": 8, "ticker": "GC=F", "category": "precious_metals"},
            {"name": "Coal", "share": 6, "ticker": "None", "category": "energy"},
            {"name": "Electronics", "share": 12, "ticker": "TSM", "category": "technology"}
        ]
    },
    "UAE": {
        "code": "ARE",
        "exports": [
            {"name": "Crude Oil", "share": 35, "ticker": "CL=F", "category": "energy"},
            {"name": "Natural Gas", "share": 12, "ticker": "NG=F", "category": "energy"},
            {"name": "Diamonds", "share": 4, "ticker": "None", "category": "precious_metals"}
        ],
        "imports": [
            {"name": "Electronics", "share": 8, "ticker": "AAPL", "category": "technology"},
            {"name": "Luxury Goods", "share": 6, "ticker": "LVMUY", "category": "consumer"},
            {"name": "Machinery", "share": 7, "ticker": "CAT", "category": "industrial"}
        ]
    },
    "USA": {
        "code": "USA",
        "exports": [
            {"name": "Aircraft", "share": 8, "ticker": "BA", "category": "industrial"},
            {"name": "Soybeans", "share": 4, "ticker": "ZS=F", "category": "agriculture"},
            {"name": "Technology", "share": 12, "ticker": "AAPL", "category": "technology"},
            {"name": "Pharmaceuticals", "share": 6, "ticker": "PFE", "category": "healthcare"}
        ],
        "imports": [
            {"name": "Crude Oil", "share": 8, "ticker": "CL=F", "category": "energy"},
            {"name": "Electronics", "share": 15, "ticker": "TSM", "category": "technology"},
            {"name": "Cars", "share": 6, "ticker": "TM", "category": "industrial"}
        ]
    },
    "China": {
        "code": "CHN",
        "exports": [
            {"name": "Electronics", "share": 20, "ticker": "TSM", "category": "technology"},
            {"name": "Textiles", "share": 8, "ticker": "VFC", "category": "consumer"},
            {"name": "Machinery", "share": 10, "ticker": "CAT", "category": "industrial"},
            {"name": "Toys", "share": 4, "ticker": "None", "category": "consumer"}
        ],
        "imports": [
            {"name": "Crude Oil", "share": 10, "ticker": "CL=F", "category": "energy"},
            {"name": "Iron Ore", "share": 8, "ticker": "VALE", "category": "industrial"},
            {"name": "Soybeans", "share": 6, "ticker": "ZS=F", "category": "agriculture"}
        ]
    }
}

# Event types and their impacts
event_impacts = {
    "war": {"risk_multiplier": 1.5, "safe_haven": ["Gold", "GC=F"], "supply_crash": True, "demand_surge": False},
    "earthquake": {"affected": ["Food", "ZW=F"], "disruption": ["Electronics", "AAPL"], "supply_crash": True, "demand_surge": True},
    "flood": {"affected": ["Agriculture", "ZS=F"], "disruption": ["Transportation", "BA"], "supply_crash": True, "demand_surge": True},
    "trade_ban": {"disruption": ["Electronics", "TSM"], "alternative": ["Domestic Goods"], "supply_crash": True, "demand_surge": False},
    "pandemic": {"affected": ["Pharmaceuticals", "PFE"], "disruption": ["Travel", "BA"], "supply_crash": False, "demand_surge": True},
    "cyber_attack": {"disruption": ["Technology", "AAPL"], "affected": ["Finance"], "supply_crash": False, "demand_surge": False}
}

# 🔹 Prediction Logic with Market Data
def predict_impact(country, event):
    data = trade_data.get(country, {"exports": [], "imports": []})
    impact = {}
    event_data = event_impacts.get(event, {})

    # country invariant factors
    country_code = data.get("code", "")

    demand_factor = 1.0
    supply_factor = 1.0
    if event_data.get("supply_crash"):
        supply_factor += 0.25
    if event_data.get("demand_surge"):
        demand_factor += 0.2

    # exports: possible supply disruption leading to price rise and status
    for product in data.get("exports", []):
        base_share = product.get("share", 0)
        adjusted = base_share * (1 + 0.01 * (supply_factor * 10))
        if event_data.get("supply_crash") and base_share > 5:
            trend = "Price ↑ (Supply risk)"
            direction = "up"
        else:
            trend = "Price ↗ (Stable to bullish)"
            direction = "up" if demand_factor > 1 or base_share > 10 else "neutral"

        impact[product["name"]] = {
            "trend": trend,
            "ticker": product.get("ticker", "None"),
            "demand_change": f"{round(demand_factor * 10, 1)}%",
            "price_change": f"{round(adjusted, 1)}%",
            "reason": f"High export share in {country} ({base_share}%), likely impacted by {event}.",
            "direction": direction
        }

    # imports: keep demand-focused logic
    for product in data.get("imports", []):
        base_share = product.get("share", 0)
        adjusted = base_share * (1 + 0.01 * (demand_factor * 10))

        if event == "war":
            trend = "Demand ↓ (Risk transfer)"
            direction = "down"
        elif event in ["earthquake", "flood"]:
            trend = "Demand ↑ (Humanitarian + reconstruction)"
            direction = "up"
        elif event == "pandemic":
            trend = "Demand ↑ (Health supply focus)"
            direction = "up"
        elif event == "trade_ban":
            trend = "Demand ↓ (Import disruption)"
            direction = "down"
        else:
            trend = "Demand mixed"
            direction = "neutral"

        impact[product["name"]] = {
            "trend": trend,
            "ticker": product.get("ticker", "None"),
            "demand_change": f"{round((demand_factor - 1) * 100 + base_share, 1)}%",
            "price_change": f"{round(adjusted, 1)}%",
            "reason": f"Import dependency at {base_share}% share; event '{event}' influences demand direction.",
            "direction": direction
        }

    # event-specific signals
    if "safe_haven" in event_data:
        safe_haven_list = event_data["safe_haven"]
        ticker = safe_haven_list[1] if isinstance(safe_haven_list, list) and len(safe_haven_list) > 1 else "GC=F"
        impact["Gold"] = {
            "trend": "Safe Haven ↑",
            "ticker": ticker,
            "demand_change": "+15%",
            "price_change": "+8%",
            "reason": "Investors seek safe assets during crisis.",
            "direction": "up"
        }

    if "affected" in event_data:
        for item in event_data["affected"]:
            if item not in impact:
                impact[item] = {
                    "trend": "High Demand ↑",
                    "ticker": get_ticker(item),
                    "demand_change": "+20%",
                    "price_change": "+12%",
                    "reason": f"Directly affected by {event}, expected to spike in demand.",
                    "direction": "up"
                }

    if "disruption" in event_data:
        for item in event_data["disruption"]:
            if item not in impact:
                impact[item] = {
                    "trend": "Supply Chain ↓",
                    "ticker": get_ticker(item),
                    "demand_change": "-12%",
                    "price_change": "-8%",
                    "reason": f"Disruption expected in {item} supply chain due to {event}.",
                    "direction": "down"
                }

    return impact

def get_ticker(product_name):
    # Simple mapping for additional products
    mapping = {
        "Food": "ZW=F",
        "Water": "None",
        "Electronics": "AAPL",
        "Machinery": "CAT",
        "Pharmaceuticals": "PFE",
        "Rice": "ZW=F",
        "Tea": "FCE.A",
        "Luxury Goods": "LVMUY",
        "Aircraft": "BA",
        "Soybeans": "ZS=F",
        "Technology": "AAPL",
        "Textiles": "VFC",
        "Iron Ore": "VALE",
        "Transportation": "BA",
        "Travel": "BA",
        "Finance": "JPM"
    }
    return mapping.get(product_name, "None")


# 🔹 Get conflicts (News API) - Updated for multiple events
@app.get("/conflicts/{event}")
def get_conflicts(event: str = "war"):
    url = f"https://newsapi.org/v2/everything?q={event}&apiKey={NEWS_API_KEY}"
    res = requests.get(url).json()

    return [
        {
            "title": article["title"],
            "country": "Global",  # Could parse location from news
            "event": event
        }
        for article in res.get("articles", [])[:5]
    ]


# 🔹 Get World Market News - Real-time news affecting global markets
@app.get("/world-news")
def get_world_news():
    """Get real-time news that affects global markets and product availability"""
    # Keywords that affect markets and product availability
    market_keywords = [
        "oil crisis", "gas shortage", "supply chain disruption",
        "war impact economy", "sanctions effects", "commodity prices",
        "trade war", "economic crisis", "market crash", "inflation spike",
        "energy crisis", "food shortage", "shipping disruption"
    ]

    all_news = []
    has_error = False
    
    for keyword in market_keywords[:3]:  # Limit to 3 queries to avoid rate limits
        try:
            url = f"https://newsapi.org/v2/everything?q={keyword}&sortBy=publishedAt&language=en&apiKey={NEWS_API_KEY}"
            res = requests.get(url, timeout=10).json()

            # Check for API errors
            if res.get("status") == "error":
                error_msg = res.get("message", "Unknown error")
                print(f"⚠️ NewsAPI Error for '{keyword}': {error_msg}")
                has_error = True
                continue

            for article in res.get("articles", [])[:2]:  # 2 articles per keyword
                try:
                    # Extract location/product impact from title
                    title = article.get("title", "Untitled")
                    impact_type = "market"

                    if any(word in title.lower() for word in ["oil", "gas", "energy", "petrol", "fuel"]):
                        impact_type = "energy"
                    elif any(word in title.lower() for word in ["food", "grain", "wheat", "rice", "agriculture"]):
                        impact_type = "agriculture"
                    elif any(word in title.lower() for word in ["war", "conflict", "sanctions"]):
                        impact_type = "geopolitical"
                    elif any(word in title.lower() for word in ["supply chain", "shipping", "trade"]):
                        impact_type = "trade"

                    # Parse and format date properly
                    published_at = article.get("publishedAt", "")
                    if published_at:
                        try:
                            # Parse ISO format date and convert to readable format
                            dt = datetime.fromisoformat(published_at.replace('Z', '+00:00'))
                            formatted_date = dt.strftime("%Y-%m-%d %H:%M")
                        except:
                            formatted_date = published_at[:10] if len(published_at) >= 10 else ""
                    else:
                        formatted_date = datetime.now().strftime("%Y-%m-%d")

                    all_news.append({
                        "title": title,
                        "description": article.get("description", "")[:200] + "..." if article.get("description") else "No description available",
                        "url": article.get("url", ""),
                        "publishedAt": formatted_date,
                        "impact_type": impact_type,
                        "source": article.get("source", {}).get("name", "Unknown")
                    })
                except Exception as e:
                    print(f"Error processing article: {e}")
                    continue

        except requests.exceptions.Timeout:
            print(f"Timeout fetching news for {keyword}")
            has_error = True
            continue
        except Exception as e:
            print(f"Error fetching news for {keyword}: {e}")
            has_error = True
            continue

    # Remove duplicates and sort by date
    seen_titles = set()
    unique_news = []
    for news in sorted(all_news, key=lambda x: x.get("publishedAt", ""), reverse=True):
        if news["title"] not in seen_titles:
            seen_titles.add(news["title"])
            unique_news.append(news)

    # If no news fetched and there was an error, return helpful message
    if len(unique_news) == 0 and has_error:
        return [{
            "title": "📰 News Service Issue",
            "description": "Unable to fetch news at the moment. The NewsAPI might be rate-limited or temporarily unavailable. Please try again in a few moments.",
            "url": "https://newsapi.org/",
            "publishedAt": datetime.now().strftime("%Y-%m-%d %H:%M"),
            "impact_type": "error",
            "source": "System"
        }]

    return unique_news[:10] if unique_news else [{
        "title": "📰 No News Available",
        "description": "No relevant news articles found at the moment. Try refreshing the page.",
        "url": "",
        "publishedAt": datetime.now().strftime("%Y-%m-%d %H:%M"),
        "impact_type": "info",
        "source": "System"
    }]


# 🔹 Get World Bank Trade Data
@app.get("/trade/{country}")
def get_trade_stats(country: str):
    """Get real trade statistics from World Bank"""
    if country in country_codes:
        code = country_codes[country]
        data = get_real_trade_data(code)
        if data:
            return {
                "country": country,
                "code": code,
                "trade_data": data,
                "source": "World Bank API"
            }
    return {"error": "Country not found or data unavailable"}

# 🔹 Get Market Data for Ticker
@app.get("/market/{ticker}")
def get_market_data(ticker: str, period: str = "1mo"):
    try:
        data = yf.Ticker(ticker)
        hist = data.history(period=period)
        # Convert to list of dicts for JSON
        result = []
        for date, row in hist.iterrows():
            result.append({
                "date": date.strftime("%Y-%m-%d"),
                "open": row["Open"],
                "high": row["High"],
                "low": row["Low"],
                "close": row["Close"],
                "volume": row["Volume"]
            })
        return {"ticker": ticker, "data": result}
    except Exception as e:
        return {"error": str(e)}


# 🔹 Prediction API
@app.get("/predict")
def predict(country: str, event: str):
    return predict_impact(country, event)


# 🔹 Simulation API
@app.get("/simulate")
def simulate(country: str, event: str):
    impact = predict_impact(country, event)
    data = trade_data.get(country, {"exports": [], "imports": []})

    # Build recommendation lists
    buy = []
    avoid = []

    for product, info in impact.items():
        trend = (info.get("trend", "")).lower()
        if "↑" in trend or "increase" in trend or "demand" in trend and "↑" not in trend:
            buy.append(product)
        if "↓" in trend or "decrease" in trend or "disruption" in trend or "supply" in trend:
            avoid.append(product)

    # Ensure unique
    buy = sorted(set(buy))
    avoid = sorted(set(avoid))

    message = (
        f"In {country}, a {event.replace('_', ' ')} is expected to impact key markets. "
        "Higher risk items are marked below. Plan stock and trade strategy accordingly. "
        "If this crisis unfolds, prioritize essential imports and secure high-demand goods."
    )

    # Export/import highlight
    top_exports = [p["name"] for p in data.get("exports", [])[:3]]
    top_imports = [p["name"] for p in data.get("imports", [])[:3]]

    return {
        "country": country,
        "event": event,
        "impact": impact,
        "recommendation": {
            "buy": buy,
            "avoid": avoid,
        },
        "top_exports": top_exports,
        "top_imports": top_imports,
        "message": message,
    }


if __name__ == "__main__":

    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8001)