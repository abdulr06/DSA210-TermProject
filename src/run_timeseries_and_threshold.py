from pathlib import Path
import numpy as np
import pandas as pd
import matplotlib
matplotlib.use("Agg")
from matplotlib.figure import Figure
from matplotlib.backends.backend_agg import FigureCanvasAgg
from scipy import stats

from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import Ridge
from sklearn.metrics import (
    accuracy_score,
    confusion_matrix,
    f1_score,
    mean_absolute_error,
    mean_squared_error,
    precision_score,
    r2_score,
    recall_score,
)
from sklearn.model_selection import StratifiedGroupKFold, TimeSeriesSplit, cross_val_predict
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

FIG_DIR = Path("figures")
FIG_DIR.mkdir(exist_ok=True)


def compute_acf(series: np.ndarray, max_lag: int) -> np.ndarray:
    x = np.asarray(series, dtype=float)
    x_centered = x - x.mean()
    denom = float(np.dot(x_centered, x_centered))
    if denom == 0:
        return np.zeros(max_lag)
    return np.array([
        float(np.dot(x_centered[k:], x_centered[:-k]) / denom)
        for k in range(1, max_lag + 1)
    ])


def ljung_box_test(series: np.ndarray, max_lag: int) -> tuple[float, float]:
    n = len(series)
    acf_vals = compute_acf(series, max_lag)
    lags = np.arange(1, max_lag + 1)
    q_stat = float(n * (n + 2) * np.sum((acf_vals ** 2) / (n - lags)))
    p_val = float(stats.chi2.sf(q_stat, df=max_lag))
    return q_stat, p_val


def main() -> None:
    # ============================================================
    # PART A: TIME-SERIES DIAGNOSTICS (MONTHLY + DAILY YOUTUBE)
    # ============================================================
    cf = pd.read_csv("data/processed/ml_monthly_burnout.csv")
    views = cf["views"].values.astype(float)
    diff_views = np.diff(views)

    acf_monthly = compute_acf(views, max_lag=12)
    lb_q_raw, lb_p_raw = ljung_box_test(views, max_lag=10)
    lb_q_diff, lb_p_diff = ljung_box_test(diff_views, max_lag=10)

    print("=== TIME-SERIES PART A: AUTOCORRELATION & STATIONARITY (N=49 MONTHS) ===")
    print(f"Monthly Views Lag-1 ACF: {acf_monthly[0]:+.3f} | Lag-12 ACF: {acf_monthly[11]:+.3f}")
    print(f"Ljung-Box (m=10) Raw Monthly Views:       Q={lb_q_raw:.2f}, p={lb_p_raw:.4f}")
    print(f"Ljung-Box (m=10) First-Differenced Views: Q={lb_q_diff:.2f}, p={lb_p_diff:.4f}")

    # Split-half level & variance shift (non-stationarity check)
    first_half, second_half = views[:24], views[24:]
    _, mw_half_p = stats.mannwhitneyu(first_half, second_half, alternative="two-sided")
    print(f"Split-Half Stationarity Check | Months 1-24 mean={first_half.mean():.1f} (SD={first_half.std():.1f}) | "
          f"Months 25-49 mean={second_half.mean():.1f} (SD={second_half.std():.1f}) | Mann-Whitney p={mw_half_p:.4f}")

    try:
        from statsmodels.tsa.stattools import adfuller, kpss
        import warnings
        with warnings.catch_warnings():
            warnings.simplefilter("ignore")
            adf_raw_p = adfuller(views)[1]
            kpss_raw_p = kpss(views, regression="c", nlags="auto")[1]
            adf_diff_p = adfuller(diff_views)[1]
            kpss_diff_p = kpss(diff_views, regression="c", nlags="auto")[1]
        print(f"Formal Tests (Raw)  | ADF p={adf_raw_p:.4f} | KPSS p={kpss_raw_p:.4f}")
        print(f"Formal Tests (Diff) | ADF p={adf_diff_p:.4f} | KPSS p={kpss_diff_p:.4f}")
    except ImportError:
        print("(statsmodels not installed; using Ljung-Box + split-half shift diagnostics)")

    # ============================================================
    # PART B: CHRONOLOGICAL TimeSeriesSplit VS. BASELINES & RESIDUALS
    # ============================================================
    reg_features = ["uploads", "highlight_share", "lag1_uploads", "lag1_views"]
    X_ts = cf[reg_features]
    y_ts = cf["views"].values.astype(float)

    tscv = TimeSeriesSplit(n_splits=5)
    y_true_all, pred_mean_all, pred_naive_all, pred_lag1_all, pred_ridge_all = [], [], [], [], []

    for tr_idx, te_idx in tscv.split(X_ts):
        X_tr, X_te = X_ts.iloc[tr_idx], X_ts.iloc[te_idx]
        y_tr, y_te = y_ts[tr_idx], y_ts[te_idx]

        ridge = make_pipeline(StandardScaler(), Ridge(alpha=1.0))
        ridge.fit(X_tr, y_tr)
        preds = np.clip(ridge.predict(X_te), 0.0, None)

        y_true_all.extend(y_te)
        pred_mean_all.extend(np.full(len(y_te), y_tr.mean()))
        pred_naive_all.extend(np.full(len(y_te), y_tr[-1]))
        pred_lag1_all.extend(X_te["lag1_views"].values)
        pred_ridge_all.extend(preds)

    y_true_arr = np.array(y_true_all)
    ts_rows = []
    for name, preds in [
        ("Mean Baseline", np.array(pred_mean_all)),
        ("Naive (Last Train Mo)", np.array(pred_naive_all)),
        ("1-Step Naive (Lag-1)", np.array(pred_lag1_all)),
        ("Ridge Regression", np.array(pred_ridge_all)),
    ]:
        ts_rows.append({
            "Model": name,
            "MAE": round(mean_absolute_error(y_true_arr, preds), 1),
            "RMSE": round(float(np.sqrt(mean_squared_error(y_true_arr, preds))), 1),
            "R2": round(r2_score(y_true_arr, preds), 3),
        })
    ts_df = pd.DataFrame(ts_rows)
    print("\n=== TIME-SERIES PART B: 5-FOLD CHRONOLOGICAL TimeSeriesSplit (40 OOS MONTHS) ===")
    print(ts_df.to_string(index=False))

    # Pre-break Ridge residual diagnostics (N=14 training window)
    train_cf = cf[cf["is_pre_break"] == 1].copy()
    ridge_pre = make_pipeline(StandardScaler(), Ridge(alpha=1.0))
    ridge_pre.fit(train_cf[reg_features], train_cf["views"])
    pre_pred = ridge_pre.predict(train_cf[reg_features])
    pre_resid = train_cf["views"].values - pre_pred
    pre_mae = mean_absolute_error(train_cf["views"], pre_pred)
    pre_rmse = float(np.sqrt(mean_squared_error(train_cf["views"], pre_pred)))
    pre_r2 = r2_score(train_cf["views"], pre_pred)
    pre_base_mae = mean_absolute_error(train_cf["views"], np.full(len(train_cf), train_cf["views"].mean()))
    lb_q_res, lb_p_res = ljung_box_test(pre_resid, max_lag=4)
    print(f"\nPre-Break Ridge Fit (N=14) | MAE={pre_mae:.1f} (Mean Baseline MAE={pre_base_mae:.1f}) | "
          f"RMSE={pre_rmse:.1f} | R2={pre_r2:.3f}")
    print(f"Pre-Break Residual Ljung-Box (m=4): Q={lb_q_res:.2f}, p={lb_p_res:.4f} "
          f"({'white noise: no memory left' if lb_p_res >= 0.05 else 'residual memory detected'})")

    # Daily weekday seasonality check (Totals.csv, N=1,462 days)
    yt_daily = pd.read_csv("data/raw/youtube/Totals.csv")
    yt_daily["Date"] = pd.to_datetime(yt_daily["Date"])
    yt_daily["dow"] = yt_daily["Date"].dt.day_name()
    day_order = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
    groups_dow = [yt_daily.loc[yt_daily["dow"] == d, "Views"].values for d in day_order]
    kw_dow, kw_dow_p = stats.kruskal(*groups_dow)
    dow_means = yt_daily.groupby("dow")["Views"].mean().reindex(day_order).round(2)
    print(f"\nDaily Views Weekly Seasonality (N={len(yt_daily)} days) | Kruskal-Wallis H={kw_dow:.3f}, p={kw_dow_p:.4f}")
    print("Mean Daily Views by Weekday:", " | ".join(f"{d[:3]}={v:.1f}" for d, v in dow_means.items()))

    # ============================================================
    # PART C: DECISION THRESHOLD TUNING ON UNSEEN-SESSION RF
    # ============================================================
    clips = pd.read_csv("data/processed/ml_clip_session_features.csv")
    drop_cols = [c for c in ["filename", "timestamp", "session_id", "is_post_creator"] if c in clips.columns]
    X_clip = clips.drop(columns=drop_cols)
    y_clip = clips["is_post_creator"].values
    groups = clips["session_id"].values

    group_cv = StratifiedGroupKFold(n_splits=5, shuffle=True, random_state=42)
    rf = RandomForestClassifier(n_estimators=200, max_depth=6, random_state=42)
    probs = cross_val_predict(rf, X_clip, y_clip, cv=group_cv, groups=groups, method="predict_proba")[:, 1]

    thresholds = np.round(np.arange(0.10, 0.71, 0.02), 2)
    sweep_rows = []
    for thr in thresholds:
        preds = (probs >= thr).astype(int)
        tn, fp, fn, tp = confusion_matrix(y_clip, preds).ravel()
        sweep_rows.append({
            "threshold": thr,
            "accuracy": accuracy_score(y_clip, preds),
            "precision": precision_score(y_clip, preds, zero_division=0),
            "recall": recall_score(y_clip, preds, zero_division=0),
            "f1": f1_score(y_clip, preds, zero_division=0),
            "fp": int(fp),
            "fn": int(fn),
        })
    sweep_df = pd.DataFrame(sweep_rows)
    best_row = sweep_df.loc[sweep_df["f1"].idxmax()]
    def_row = sweep_df.loc[sweep_df["threshold"] == 0.50].iloc[0]

    print("\n=== CLASSIFICATION PART C: UNSEEN-SESSION RF THRESHOLD TUNING ===")
    print(f"Default (t=0.50) | Acc={def_row['accuracy']:.3f} | Prec={def_row['precision']:.3f} | "
          f"Rec={def_row['recall']:.3f} | F1={def_row['f1']:.3f} | FP={int(def_row['fp'])}, FN={int(def_row['fn'])}")
    print(f"Optimal (t={best_row['threshold']:.2f}) | Acc={best_row['accuracy']:.3f} | Prec={best_row['precision']:.3f} | "
          f"Rec={best_row['recall']:.3f} | F1={best_row['f1']:.3f} | FP={int(best_row['fp'])}, FN={int(best_row['fn'])}")

    # ============================================================
    # FIGURE 10: 2x2 TIME-SERIES & THRESHOLD DIAGNOSTICS
    # ============================================================
    fig = Figure(figsize=(14.5, 9.4))
    FigureCanvasAgg(fig)
    (ax1, ax2), (ax3, ax4) = fig.subplots(2, 2)

    # Top-Left: ACF of Monthly Views
    lags = np.arange(1, 13)
    ci_bound = 1.96 / np.sqrt(len(views))
    ax1.axhspan(-ci_bound, ci_bound, color="#94a3b8", alpha=0.22, label=f"95% White-Noise Band (±{ci_bound:.2f})")
    ax1.axhline(0, color="#0f172a", linewidth=1)
    bar_cols = ["#2563eb" if abs(v) > ci_bound else "#64748b" for v in acf_monthly]
    ax1.bar(lags, acf_monthly, color=bar_cols, width=0.55, alpha=0.88)
    ax1.set_xticks(lags)
    ax1.set_ylim(-0.5, 1.05)
    ax1.set_xlabel("Lag k (Months)", fontweight="bold")
    ax1.set_ylabel("Autocorrelation (ACF)", fontweight="bold")
    ax1.set_title(f"Monthly Views ACF (Ljung-Box m=10: p={lb_p_raw:.4f})", fontsize=11.5, fontweight="bold")
    ax1.legend(loc="upper right", fontsize=8.5)
    ax1.grid(True, axis="y", alpha=0.25)

    # Top-Right: Pre-Break Ridge Residuals vs. Predicted
    ax2.axhline(0, color="#ef4444", linestyle="--", linewidth=1.6)
    ax2.scatter(pre_pred, pre_resid, color="#2563eb", s=70, alpha=0.88, edgecolor="white", linewidth=0.7)
    ax2.set_xlabel("Predicted Monthly Views (Pre-Break Ridge)", fontweight="bold")
    ax2.set_ylabel("Residual (Actual - Predicted)", fontweight="bold")
    ax2.set_title(f"Pre-Break Ridge Residuals (R²={pre_r2:.2f}, Ljung-Box p={lb_p_res:.2f})", fontsize=11.5, fontweight="bold")
    ax2.grid(True, alpha=0.25)

    # Bottom-Left: Chronological TimeSeriesSplit MAE Comparison
    y_m = np.arange(len(ts_df))
    cols_bar = ["#94a3b8", "#f59e0b", "#6366f1", "#10b981"]
    bars = ax3.barh(y_m, ts_df["MAE"], color=cols_bar, alpha=0.88)
    ax3.set_yticks(y_m)
    ax3.set_yticklabels(ts_df["Model"], fontsize=9.5, fontweight="bold")
    ax3.invert_yaxis()
    ax3.set_xlim(0, ts_df["MAE"].max() * 1.25)
    ax3.set_xlabel("Out-of-Sample MAE (Views / Month, Lower Is Better)", fontweight="bold")
    ax3.set_title("Chronological 5-Fold TimeSeriesSplit vs. Baselines", fontsize=11.5, fontweight="bold")
    for bar, (_, r) in zip(bars, ts_df.iterrows()):
        ax3.text(r["MAE"] + 6, bar.get_y() + bar.get_height() / 2,
                 f"MAE {r['MAE']:.1f} (R²={r['R2']:.2f})", va="center", fontsize=8.8, fontweight="bold", color="#0f172a")
    ax3.grid(True, axis="x", alpha=0.25)

    # Bottom-Right: Unseen-Session RF Threshold Tuning Curve
    ax4.plot(sweep_df["threshold"], sweep_df["precision"], color="#2563eb", linewidth=2.2, label="Precision")
    ax4.plot(sweep_df["threshold"], sweep_df["recall"], color="#f59e0b", linewidth=2.2, label="Recall")
    ax4.plot(sweep_df["threshold"], sweep_df["f1"], color="#10b981", linewidth=2.6, label="F1-Score")
    ax4.axvline(0.50, color="#64748b", linestyle=":", linewidth=1.6, label=f"Default t=0.50 (F1={def_row['f1']:.3f})")
    ax4.axvline(best_row["threshold"], color="#ef4444", linestyle="--", linewidth=1.8,
                label=f"Optimal t={best_row['threshold']:.2f} (F1={best_row['f1']:.3f})")
    ax4.set_xlabel("Classification Probability Threshold (t)", fontweight="bold")
    ax4.set_ylabel("Out-of-Session Score", fontweight="bold")
    ax4.set_ylim(0, 1.0)
    ax4.set_title("Threshold Tuning: Unseen-Session Random Forest", fontsize=11.5, fontweight="bold")
    ax4.legend(loc="upper right", fontsize=8.2)
    ax4.grid(True, alpha=0.25)

    fig.tight_layout(pad=1.6)
    out_path = FIG_DIR / "10_timeseries_and_threshold.png"
    fig.savefig(out_path, dpi=180, bbox_inches="tight")
    print(f"\nSaved figure to {out_path}")


if __name__ == "__main__":
    main()