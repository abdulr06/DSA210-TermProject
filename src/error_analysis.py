import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import StratifiedGroupKFold, cross_val_predict

df = pd.read_csv("data/processed/ml_clip_session_features.csv")
drop_cols = [c for c in ["filename", "timestamp", "session_id", "is_post_creator"] if c in df.columns]
X = df.drop(columns=drop_cols)
y = df["is_post_creator"]
groups = df["session_id"]

group_cv = StratifiedGroupKFold(n_splits=5, shuffle=True, random_state=42)
rf = RandomForestClassifier(n_estimators=200, max_depth=6, random_state=42)

df["pred_unseen"] = cross_val_predict(rf, X, y, cv=group_cv, groups=groups)
df["prob_post_creator"] = cross_val_predict(rf, X, y, cv=group_cv, groups=groups, method="predict_proba")[:, 1]
df["is_correct"] = df["is_post_creator"] == df["pred_unseen"]

errors = df[~df["is_correct"]].copy()
errors["error_type"] = errors.apply(
    lambda r: "False Positive (Creator -> Post)" if r["pred_unseen"] == 1 else "False Negative (Post -> Creator)",
    axis=1,
)

print(f"Unseen-Session Misclassified Clips: {len(errors)} / {len(df)} ({len(errors)/len(df):.2%})\n")
print("=== ERROR TYPE BREAKDOWN ===")
print(errors["error_type"].value_counts().to_string())

print("\n=== MEAN FEATURE PROFILE: CORRECT VS. MISCLASSIFIED ===")
profile = df.groupby("is_correct")[["hour", "session_clip_count", "duration_sec", "file_size_mb", "is_weekend"]].mean().round(2)
profile.index = ["Misclassified", "Correct"]
print(profile.to_string())

errors["year_month"] = pd.to_datetime(errors["timestamp"]).dt.to_period("M").astype(str)
print("\n=== TOP 8 MONTHS WITH MOST MISCLASSIFICATIONS ===")
print(errors["year_month"].value_counts().head(8).to_string())

out_cols = ["filename", "timestamp", "session_id", "hour", "session_clip_count", "duration_sec", "prob_post_creator", "error_type"]
errors[out_cols].to_csv("data/processed/rf_unseen_session_errors.csv", index=False)
print("\nSaved detailed error log to data/processed/rf_unseen_session_errors.csv")