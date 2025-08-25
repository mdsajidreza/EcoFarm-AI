# EcoFarm AI (Deploy-Ready)

This repo contains:
- **backend/** Flask API that trains a small demo model and exposes `/predict` and `/metrics`.
- **frontend/** React app that calls the API and shows top-3 crop recommendations.

## Local Setup

### Backend
```bash
cd backend
pip install -r requirements.txt
python main.py
# API at http://localhost:5000
```

### Frontend
```bash
cd frontend
# node 18+ recommended
npm install
npm start
# App at http://localhost:3000
# Make sure backend is running on http://localhost:5000
```

If backend is deployed somewhere else, set environment variables before build/start:
```bash
# Example
REACT_APP_API_URL=https://your-api.onrender.com/predict \
REACT_APP_METRICS_URL=https://your-api.onrender.com/metrics \
npm run build
```

## Deploy

### Backend on Render (recommended)
1. Push this repo to GitHub.
2. Create a new **Web Service** on https://render.com and connect the repo.
3. **Build Command**: `pip install -r backend/requirements.txt`
4. **Start Command**: `gunicorn main:app` (set **Root Directory** to `backend/` in Render settings)
5. After deploy, note your API URL, e.g. `https://ecofarm-api.onrender.com`

### Frontend on Netlify (or Vercel)
1. In Netlify, create new site from Git.
2. **Base directory**: `frontend`
3. **Build command**: `npm run build`
4. **Publish directory**: `build`
5. Add environment variables (optional):  
   - `REACT_APP_API_URL=https://ecofarm-api.onrender.com/predict`
   - `REACT_APP_METRICS_URL=https://ecofarm-api.onrender.com/metrics`

## API

- `GET /` → health
- `GET /metrics` → model metrics
- `POST /predict` → body:
```json
{
  "state": "Madhya Pradesh",
  "soil_type": "Loamy",
  "season": "Kharif",
  "ph": 6.8,
  "nitrogen": 0.35,
  "rainfall_mm": 120,
  "temp_c": 28
}
```

Response:
```json
{
  "recommendations": [
    {"crop": "Soybean", "success_prob": 0.82},
    {"crop": "Maize", "success_prob": 0.75},
    {"crop": "Cotton", "success_prob": 0.60}
  ]
}
```

## Notes
- Replace demo embedded CSV in `backend/main.py` with your real dataset for better accuracy.
- For CORS with Netlify/Vercel, Flask-CORS is already enabled.
