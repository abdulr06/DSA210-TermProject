import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import brier_score_loss
from sklearn.model_selection import StratifiedGroupKFold, cross_val_predict


def main() -> None:
    df = pd.read_csv("data/processed/ml_clip_session_features.csv")
    drop_cols = [c for c in ["filename", "timestamp", "session_id", "is_post_creator"] if c in df.columns]
    X = df.drop(columns=drop_cols)
    y = df["is_post_creator"].values
    groups = df["session_id"].values

    group_cv = StratifiedGroupKFold(n_splits=5, shuffle=True, random_state=42)
    rf = RandomForestClassifier(n_estimators=200, max_depth=6, random_state=42)
    probs = cross_val_predict(rf, X, y, cv=group_cv, groups=groups, method="predict_proba")[:, 1]
    preds = (probs >= 0.50).astype(int)

    # 1. Brier Score (vs. constant prevalence baseline)
    brier = brier_score_loss(y, probs)
    brier_base = brier_score_loss(y, np.full_like(probs, y.mean()))
    print("=== UNSEEN-SESSION RF: CALIBRATION AUDIT ===")
    print(f"Brier Score: {brier:.4f} (Constant Baseline: {brier_base:.4f}, lower is better)")

    # 2. 5-bin Reliability Table & ECE
    bins = np.linspace(0.0, 1.0, 6)
    ece = 0.0
    print("\nBin         |   n  | Mean Pred | Actual Post% | |Gap|")
    print("-" * 55)
    for i in range(len(bins) - 1):
        lo, hi = bins[i], bins[i + 1]
        mask = (probs >= lo) & (probs < hi if i < len(bins) - 2 else probs <= hi)
        if mask.sum() == 0:
            continue
        mean_p = probs[mask].mean()
        actual = y[mask].mean()
        gap = abs(actual - mean_p)
        ece += gap * (mask.sum() / len(y))
        print(f"[{lo:.1f}, {hi:.1f}]  | {mask.sum():4d} |   {mean_p:.3f}   |    {actual:.3f}     | {gap:.3f}")
    print(f"Expected Calibration Error (ECE): {ece:.4f}")

    # 3. Subgroup Error Rates (at default t=0.50 and tuned t=0.18)
    df = df.copy()
    df["err_050"] = (preds != y).astype(int)
    df["err_018"] = ((probs >= 0.18).astype(int) != y).astype(int)
    df["day_type"] = np.where(df["is_weekend"] == 1, "Weekend", "Weekday")
    df["era_label"] = np.where(df["is_post_creator"] == 1, "Post-Creator", "Creator Era")
    df["hour_block"] = pd.cut(
        df["hour"],
        bins=[-1, 11, 16, 21, 23],
        labels=["00-11 (Morning)", "12-16 (Afternoon)", "17-21 (Evening)", "22-23 (Late)"],
    )

    print("\n=== SUBGROUP ERROR RATES (t=0.50 vs. t=0.18) ===")
    for col in ["era_label", "day_type", "hour_block"]:
        tbl = df.groupby(col, observed=True).agg(
            n=("err_050", "size"),
            err_rate_050=("err_050", "mean"),
            err_rate_018=("err_018", "mean"),
        ).round(3)
        print(f"\nBy {col}:")
        print(tbl.to_string())

    # 4. Dropped Rows & Local Path Privacy Check
    raw_clips = pd.read_csv("data/processed/clips_metadata.csv")
    unplayable = int((raw_clips["is_playable"] == False).sum())
    has_user_path = raw_clips["source_root"].astype(str).str.contains(r"Users\\", regex=True).any()
    yt_raw = pd.read_csv("data/raw/youtube/Table data.csv")
    yt_raw = yt_raw[yt_raw["Content"] != "Total"]
    undated_yt = int(pd.to_datetime(yt_raw["Video publish time"], errors="coerce").isna().sum())

    print("\n=== DATA AUDIT & PRIVACY CHECK ===")
    print(f"Dropped unplayable clips: {unplayable} / {len(raw_clips)}")
    print(f"Dropped undated YouTube rows: {undated_yt} / {len(yt_raw)}")
    print(f"Local Windows user path present in clips_metadata.csv source_root: {has_user_path}")


if __name__ == "__main__":
    main()