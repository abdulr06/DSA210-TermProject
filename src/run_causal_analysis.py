from pathlib import Path
import numpy as np
import pandas as pd
import matplotlib
matplotlib.use("Agg")
from matplotlib.figure import Figure
from matplotlib.backends.backend_agg import FigureCanvasAgg

from sklearn.linear_model import LogisticRegression, LinearRegression
from sklearn.neighbors import KNeighborsRegressor
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

FIG_DIR = Path("figures")
FIG_DIR.mkdir(exist_ok=True)


def compute_smd(df: pd.DataFrame, col: str, t_col: str, weights: np.ndarray | None = None) -> float:
    tr = df[df[t_col] == 1]
    un = df[df[t_col] == 0]
    pooled_sd = np.sqrt(0.5 * (tr[col].var(ddof=1) + un[col].var(ddof=1)))
    if pooled_sd == 0 or np.isnan(pooled_sd):
        return 0.0
    if weights is None:
        return float((tr[col].mean() - un[col].mean()) / pooled_sd)
    w_tr = weights[df[t_col].values == 1]
    w_un = weights[df[t_col].values == 0]
    m_tr = np.average(tr[col].values, weights=w_tr)
    m_un = np.average(un[col].values, weights=w_un)
    return float((m_tr - m_un) / pooled_sd)


def main() -> None:
    raw = pd.read_csv("data/processed/ml_youtube_features.csv")

    # Exclude the 5 long-form league streams for a clean binary comparison:
    # T = 1 (Edited Highlights) vs. T = 0 (Casual / Unedited Uploads)
    df = raw[raw["format_Long_Form_League"] == 0].copy().reset_index(drop=True)
    T = "format_Edited_Highlights"
    Y = "Views"

    candidate_confounders = [
        "rolling_30d_uploads",
        "days_since_prev_upload",
        "title_length",
        "has_exclamation_or_caps",
        "is_weekend",
    ]
    confounders = [c for c in candidate_confounders if df[c].std() > 0]

    X = df[confounders]
    t = df[T].values.astype(float)
    y = df[Y].values.astype(float)
    n = len(df)

    # 1. Propensity score model e(x) = P(T=1 | X)
    ps_pipe = make_pipeline(StandardScaler(), LogisticRegression(C=1.0, max_iter=1000, random_state=42))
    ps_pipe.fit(X, t)
    e = ps_pipe.predict_proba(X)[:, 1]
    df["e"] = e

    # Overlap summary
    e_tr = df.loc[df[T] == 1, "e"]
    e_un = df.loc[df[T] == 0, "e"]
    print("=== CAUSAL INFERENCE: EDITED HIGHLIGHTS (T=1) VS. CASUAL UPLOADS (T=0) ===")
    print(f"Sample Size: N = {n} (Treated Highlights = {int(t.sum())}, Control Casual = {int((1 - t).sum())})")
    print(f"Excluded Post-Treatment Mediators: Thumbnail CTR (%), Watch Time (hours)")
    print(f"Propensity Score Overlap | Treated: [{e_tr.min():.3f}, {e_tr.max():.3f}] (mean {e_tr.mean():.3f}) | "
          f"Control: [{e_un.min():.3f}, {e_un.max():.3f}] (mean {e_un.mean():.3f})")

    # 2. Covariate balance (|SMD| before vs. after IPW)
    ipw_weights = np.where(t == 1, 1.0 / e, 1.0 / (1.0 - e))
    smd_rows = []
    for col in confounders:
        smd_before = abs(compute_smd(df, col, T, weights=None))
        smd_after = abs(compute_smd(df, col, T, weights=ipw_weights))
        smd_rows.append({"Feature": col, "SMD_Before": round(smd_before, 3), "SMD_After_IPW": round(smd_after, 3)})
    smd_df = pd.DataFrame(smd_rows).sort_values("SMD_Before", ascending=True)
    print("\n=== COVARIATE BALANCE (|SMD|, TARGET < 0.10) ===")
    print(smd_df.sort_values("SMD_Before", ascending=False).to_string(index=False))

    # 3. Four ATE estimators (Naive, 1-NN Matching, IPW, Outcome Model)
    ate_naive = float(y[t == 1].mean() - y[t == 0].mean())

    tr_df = df[df[T] == 1]
    un_df = df[df[T] == 0]
    nn_un = KNeighborsRegressor(n_neighbors=1).fit(un_df[["e"]], un_df[Y])
    nn_tr = KNeighborsRegressor(n_neighbors=1).fit(tr_df[["e"]], tr_df[Y])
    twin_of_tr = nn_un.predict(tr_df[["e"]])
    twin_of_un = nn_tr.predict(un_df[["e"]])
    ate_matching = float(np.r_[tr_df[Y].values - twin_of_tr, twin_of_un - un_df[Y].values].mean())

    ey1_ipw = float((t * y / e).sum() / n)
    ey0_ipw = float(((1.0 - t) * y / (1.0 - e)).sum() / n)
    ate_ipw = ey1_ipw - ey0_ipw

    # Normalized (Hajek) IPW as stability check against weight variance
    ey1_hajek = float((t * y / e).sum() / (t / e).sum())
    ey0_hajek = float(((1.0 - t) * y / (1.0 - e)).sum() / ((1.0 - t) / (1.0 - e)).sum())
    ate_hajek = ey1_hajek - ey0_hajek

    m1 = LinearRegression().fit(X[t == 1], y[t == 1])
    m0 = LinearRegression().fit(X[t == 0], y[t == 0])
    ate_outcome = float((m1.predict(X) - m0.predict(X)).mean())

    # Bootstrap 95% CI for Outcome Model & Hajek IPW (non-parametric, 1,000 resamples)
    rng = np.random.default_rng(42)
    boot_om, boot_hajek = [], []
    for _ in range(1000):
        idx = rng.integers(0, n, size=n)
        tb, yb, Xb = t[idx], y[idx], X.iloc[idx]
        if tb.sum() < 8 or (1 - tb).sum() < 15:
            continue
        ps_b = make_pipeline(StandardScaler(), LogisticRegression(C=1.0, max_iter=500, random_state=42)).fit(Xb, tb)
        eb = np.clip(ps_b.predict_proba(Xb)[:, 1], 0.02, 0.98)
        b_h = (tb * yb / eb).sum() / (tb / eb).sum() - ((1 - tb) * yb / (1 - eb)).sum() / ((1 - tb) / (1 - eb)).sum()
        boot_hajek.append(b_h)
        m1_b = LinearRegression().fit(Xb[tb == 1], yb[tb == 1])
        m0_b = LinearRegression().fit(Xb[tb == 0], yb[tb == 0])
        boot_om.append((m1_b.predict(Xb) - m0_b.predict(Xb)).mean())

    ci_hajek = np.percentile(boot_hajek, [2.5, 97.5])
    ci_om = np.percentile(boot_om, [2.5, 97.5])

    print("\n=== ESTIMATED CAUSAL EFFECT (ATE: EXTRA VIEWS FROM EDITED HIGHLIGHTS) ===")
    print(f"Naive Difference (Unadjusted):     {ate_naive:+.1f} views")
    print(f"1-NN Propensity Matching:          {ate_matching:+.1f} views")
    print(f"Inverse Propensity Weighting:      {ate_ipw:+.1f} views (Hajek stabilized: {ate_hajek:+.1f}, 95% CI [{ci_hajek[0]:+.1f}, {ci_hajek[1]:+.1f}])")
    print(f"Outcome Model (T-Learner OLS):     {ate_outcome:+.1f} views (95% CI [{ci_om[0]:+.1f}, {ci_om[1]:+.1f}])")

    # 4. Save 3-panel diagnostic figure
    fig = Figure(figsize=(15.5, 4.8))
    FigureCanvasAgg(fig)
    ax1, ax2, ax3 = fig.subplots(1, 3)

    # Panel 1: Mirrored Propensity Score Overlap
    bins = np.linspace(0, 0.85, 18)
    h_tr, edges = np.histogram(e_tr, bins=bins, density=True)
    h_un, _ = np.histogram(e_un, bins=bins, density=True)
    centers = 0.5 * (edges[:-1] + edges[1:])
    width = edges[1] - edges[0]
    ax1.bar(centers, h_tr, width=width * 0.92, color="#f59e0b", alpha=0.8, label=f"Edited Highlights (n={int(t.sum())})")
    ax1.bar(centers, -h_un, width=width * 0.92, color="#2563eb", alpha=0.75, label=f"Casual Uploads (n={int((1-t).sum())})")
    ax1.axhline(0, color="#0f172a", linewidth=1)
    ax1.set_xlabel("Propensity Score e(x) = P(Highlight | X)", fontweight="bold")
    ax1.set_ylabel("Density (Mirrored)", fontweight="bold")
    ax1.set_title("Propensity Score Overlap", fontsize=11.5, fontweight="bold")
    ax1.legend(loc="lower right", fontsize=8.5)
    ax1.grid(True, alpha=0.25)

    # Panel 2: Covariate Balance Love Plot
    label_map = {
        "rolling_30d_uploads": "30-Day Uploads",
        "days_since_prev_upload": "Upload Gap (Days)",
        "title_length": "Title Length",
        "has_exclamation_or_caps": "Caps / Exclamation",
        "is_weekend": "Weekend Upload",
    }
    y_pos = np.arange(len(smd_df))
    ax2.axvspan(0, 0.1, color="#10b981", alpha=0.14, label="|SMD| < 0.10 (Balanced)")
    ax2.axvline(0.1, color="#10b981", linestyle="--", linewidth=1.2)
    ax2.scatter(smd_df["SMD_Before"], y_pos, color="#ef4444", s=65, zorder=5, label="Before IPW")
    ax2.scatter(smd_df["SMD_After_IPW"], y_pos, color="#2563eb", s=65, zorder=5, label="After IPW")
    for idx, (_, r) in enumerate(smd_df.iterrows()):
        ax2.plot([r["SMD_Before"], r["SMD_After_IPW"]], [idx, idx], color="#94a3b8", linewidth=1.2, zorder=3)
    ax2.set_yticks(y_pos)
    ax2.set_yticklabels([label_map.get(f, f) for f in smd_df["Feature"]], fontsize=9.5)
    ax2.set_xlabel("|Standardized Mean Difference|", fontweight="bold")
    ax2.set_title("Confounder Balance Before vs. After IPW", fontsize=11.5, fontweight="bold")
    ax2.legend(loc="lower right", fontsize=8)
    ax2.grid(True, axis="x", alpha=0.25)

    # Panel 3: Estimator Comparison
    methods = ["Outcome Model\n(T-Learner)", "Weighting\n(Hajek IPW)", "1-NN Propensity\nMatching", "Naive\nDifference"]
    vals = [ate_outcome, ate_hajek, ate_matching, ate_naive]
    bar_colors = ["#10b981", "#2563eb", "#7c3aed", "#ef4444"]
    y_m = np.arange(len(methods))
    ax3.axvline(0, color="#64748b", linestyle="--", linewidth=1)
    ax3.hlines(y_m, 0, vals, color=bar_colors, linewidth=2.5, alpha=0.8)
    ax3.scatter(vals, y_m, color=bar_colors, s=85, zorder=5)
    for yi, v in zip(y_m, vals):
        offset = 3.5 if v >= 0 else -3.5
        ha = "left" if v >= 0 else "right"
        ax3.text(v + offset, yi, f"{v:+.1f}", va="center", ha=ha, fontweight="bold", fontsize=9.5, color="#0f172a")
    ax3.set_yticks(y_m)
    ax3.set_yticklabels(methods, fontsize=9.5)
    ax3.set_xlim(min(0, min(vals) - 18), max(vals) + 22)
    ax3.set_xlabel("Estimated Effect on Views (ATE)", fontweight="bold")
    ax3.set_title("Naive vs. Adjusted Causal Effect", fontsize=11.5, fontweight="bold")
    ax3.grid(True, axis="x", alpha=0.25)

    fig.tight_layout(pad=1.4)
    out_path = FIG_DIR / "08_causal_video_format.png"
    fig.savefig(out_path, dpi=180, bbox_inches="tight")
    print(f"\nSaved figure to {out_path}")


if __name__ == "__main__":
    main()