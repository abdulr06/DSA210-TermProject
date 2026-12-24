import json
from pathlib import Path
import numpy as np
import pandas as pd
from sklearn.linear_model import Ridge
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

PROC = Path("data/processed")
OUT_JSON = PROC / "showcase_data.json"


def main() -> None:
    fn = pd.read_csv(PROC / "fortnite_seasons_clean.csv")
    cf = pd.read_csv(PROC / "ml_monthly_burnout.csv")
    clips = pd.read_csv(PROC / "clips_metadata.csv")
    clips["timestamp"] = pd.to_datetime(clips["timestamp"], format="ISO8601")
    playable = clips[clips["is_playable"] == True].copy()

    # 1. Fit exact pre-break Ridge model and extract scaler + weights for client-side simulation
    train_cf = cf[cf["is_pre_break"] == 1].copy()
    reg_features = ["uploads", "highlight_share", "lag1_uploads", "lag1_views"]
    ridge_pipe = make_pipeline(StandardScaler(), Ridge(alpha=1.0))
    ridge_pipe.fit(train_cf[reg_features], train_cf["views"])

    scaler = ridge_pipe.named_steps["standardscaler"]
    ridge = ridge_pipe.named_steps["ridge"]

    # 2. Circadian hourly distribution (% share before vs. after Nov 2, 2023)
    playable["post_yt"] = playable["timestamp"] >= pd.Timestamp("2023-11-02")
    hourly = playable.groupby(["post_yt", "hour"]).size().unstack(level=0, fill_value=0).reindex(range(24), fill_value=0)
    hourly_pct = (hourly.div(hourly.sum(axis=0), axis=1) * 100).round(2)

    circadian = [
        {"hour": int(h), "creator_pct": float(hourly_pct.loc[h, False]), "post_creator_pct": float(hourly_pct.loc[h, True])}
        for h in range(24)
    ]

    # 3. Seasonal telemetry series
    seasons = [
        {
            "season": row["season"],
            "era": row["era"],
            "matches": int(row["matches"]),
            "win_pct": float(row["win_pct"]),
            "top_tier_rate_pct": float(row["top_tier_rate_pct"]),
            "hours_played": float(row["hours_played"]),
        }
        for _, row in fn.iterrows()
    ]

    # 4. Monthly YouTube timeline
    monthly = [
        {
            "month": row["month"],
            "views": int(row["views"]),
            "uploads": int(row["uploads"]),
            "highlights": int(row["highlights"]),
            "highlight_share": round(float(row["highlight_share"]), 4),
            "is_pre_break": int(row["is_pre_break"]),
        }
        for _, row in cf.iterrows()
    ]

    payload = {
        "kpis": {
            "total_clips": int(len(clips)),
            "playable_clips": int(len(playable)),
            "total_seasons": int(len(fn)),
            "total_matches": int(fn["matches"].sum()),
            "total_hours": round(float(fn["hours_played"].sum()), 1),
            "total_views": int(cf["views"].sum()),
            "prime_win_pct": round(float(fn[fn["era"] == "Prime_Creator_Era"]["win_pct"].mean()), 2),
            "post_win_pct": round(float(fn[fn["era"] == "Post_Creator_Era"]["win_pct"].mean()), 2),
            "cadence_break_month": "2020-12",
        },
        "ridge_model": {
            "features": reg_features,
            "scaler_mean": [round(float(x), 6) for x in scaler.mean_],
            "scaler_scale": [round(float(x), 6) for x in scaler.scale_],
            "coef": [round(float(x), 6) for x in ridge.coef_],
            "intercept": round(float(ridge.intercept_), 6),
        },
        "seasons": seasons,
        "monthly_youtube": monthly,
        "circadian": circadian,
        "ml_benchmarks": {
            "clip_sessions": [
                {"model": "Dummy Baseline", "clip_auc": 0.500, "group_auc": 0.500, "no_size_auc": 0.500},
                {"model": "Logistic Regression", "clip_auc": 0.716, "group_auc": 0.602, "no_size_auc": 0.597},
                {"model": "k-NN (k=25)", "clip_auc": 0.954, "group_auc": 0.645, "no_size_auc": 0.643},
                {"model": "Decision Tree (Pruned)", "clip_auc": 0.900, "group_auc": 0.671, "no_size_auc": 0.662},
                {"model": "Random Forest", "clip_auc": 0.969, "group_auc": 0.711, "no_size_auc": 0.703},
            ],
            "youtube_breakout": [
                {"model": "Dummy Baseline", "accuracy": 0.524, "f1": 0.000, "auc": 0.500},
                {"model": "Logistic Regression", "accuracy": 0.695, "f1": 0.645, "auc": 0.753},
                {"model": "k-NN (k=7)", "accuracy": 0.710, "f1": 0.662, "auc": 0.802},
                {"model": "Decision Tree (Pruned)", "accuracy": 0.702, "f1": 0.667, "auc": 0.776},
                {"model": "Random Forest", "accuracy": 0.687, "f1": 0.657, "auc": 0.765},
            ],
        },
    }

    OUT_JSON.write_text(json.dumps(payload, indent=2), encoding="utf-8")
    print(f"Exported showcase payload to {OUT_JSON} ({OUT_JSON.stat().st_size:,} bytes)")


if __name__ == "__main__":
    main()