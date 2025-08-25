from flask import Flask, request, jsonify
from flask_cors import CORS
import io
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import OneHotEncoder
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, f1_score, top_k_accuracy_score

# Demo dataset (replace with your real CSV later)
CSV_DATA = """state,soil_type,ph,nitrogen,rainfall_mm,temp_c,season,crop,yield_kg_per_ha
Madhya Pradesh,Loamy,6.8,0.35,120,28,Kharif,Soybean,2500
Madhya Pradesh,Loamy,6.7,0.32,130,29,Kharif,Soybean,2450
Madhya Pradesh,Loamy,6.9,0.36,110,27,Kharif,Maize,2100
Bihar,Clay,7.2,0.40,150,30,Rabi,Wheat,3200
Bihar,Clay,7.0,0.38,140,29,Rabi,Wheat,3100
Bihar,Silty,6.5,0.33,170,31,Kharif,Rice,3400
Maharashtra,Black,6.5,0.30,90,32,Kharif,Cotton,1800
Maharashtra,Black,6.4,0.28,85,33,Kharif,Cotton,1750
Maharashtra,Sandy,7.1,0.25,70,34,Zaid,Millet,1600
Punjab,Loamy,7.3,0.42,60,20,Rabi,Wheat,3300
Punjab,Loamy,6.6,0.37,190,30,Kharif,Rice,3600
Odisha,Clay,6.2,0.34,220,29,Kharif,Rice,3550
Karnataka,Sandy,6.9,0.27,80,32,Zaid,Millet,1500
Karnataka,Red,6.7,0.31,100,30,Kharif,Maize,2000
Gujarat,Black,7.0,0.29,95,33,Kharif,Cotton,1850
West Bengal,Silty,6.4,0.35,210,28,Kharif,Rice,3700"""

def build_model():
    df = pd.read_csv(io.StringIO(CSV_DATA))
    y = df["crop"]
    X = df.drop(columns=["crop","yield_kg_per_ha"])

    cat_cols = ["state","soil_type","season"]
    num_cols = ["ph","nitrogen","rainfall_mm","temp_c"]

    pre = ColumnTransformer([("cat", OneHotEncoder(handle_unknown="ignore"), cat_cols)], remainder="passthrough")
    clf = Pipeline([("pre", pre), ("rf", RandomForestClassifier(n_estimators=300, random_state=42))])

    Xtr, Xte, ytr, yte = train_test_split(X, y, test_size=0.25, random_state=42, stratify=y)
    clf.fit(Xtr, ytr)
    preds = clf.predict(Xte)
    proba = clf.predict_proba(Xte)

    try:
        top3 = top_k_accuracy_score(yte, proba, k=3)
    except Exception:
        top3 = None

    metrics = {
        "accuracy": round(float(accuracy_score(yte, preds)), 3),
        "macro_f1": round(float(f1_score(yte, preds, average="macro")), 3),
        "top3_accuracy": round(float(top3), 3) if top3 is not None else None,
        "classes": list(clf.classes_),
    }
    return clf, metrics

MODEL, METRICS = build_model()

app = Flask(__name__)
CORS(app)

@app.get("/")
def health():
    return jsonify({"ok": True, "service": "EcoFarm AI API", "endpoints": ["/predict","/metrics"]})

@app.get("/metrics")
def metrics():
    return jsonify(METRICS)

@app.post("/predict")
def predict():
    data = request.get_json(force=True) or {}
    row = {
        "state": str(data.get("state", "Madhya Pradesh")),
        "soil_type": str(data.get("soil_type", "Loamy")),
        "season": str(data.get("season", "Kharif")),
        "ph": float(data.get("ph", 6.8)),
        "nitrogen": float(data.get("nitrogen", 0.35)),
        "rainfall_mm": float(data.get("rainfall_mm", 120)),
        "temp_c": float(data.get("temp_c", 28)),
    }
    import pandas as pd
    X = pd.DataFrame([row])
    proba = MODEL.predict_proba(X)[0]
    classes = list(MODEL.classes_)
    pairs = sorted(zip(classes, proba), key=lambda x: x[1], reverse=True)[:3]
    return jsonify({
        "recommendations": [{"crop": c, "success_prob": float(round(p, 4))} for c, p in pairs],
        "input_used": row
    })

if __name__ == "__main__":
    # For local dev: python main.py
    app.run(host="0.0.0.0", port=5000)
