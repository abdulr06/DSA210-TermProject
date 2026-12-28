from pathlib import Path
import numpy as np
import pandas as pd
import matplotlib
matplotlib.use("Agg")
from matplotlib.figure import Figure
from matplotlib.backends.backend_agg import FigureCanvasAgg

from sklearn.cluster import KMeans
from sklearn.decomposition import PCA
from sklearn.metrics import adjusted_rand_score, silhouette_score
from sklearn.preprocessing import StandardScaler

FIG_DIR = Path("figures")
FIG_DIR.mkdir(exist_ok=True)


def main() -> None:
    # ============================================================
    # PART A: 32 FORTNITE SEASONS (HIDE DATES & ERA LABELS)
    # ============================================================
    fn = pd.read_csv("data/processed/fortnite_seasons_clean.csv")
    season_features = [
        "matches",
        "hours_played",
        "win_pct",
        "top_tier_rate_pct",
        "top_mid_rate_pct",
        "avg_match_min",
    ]
    pretty_names = {
        "matches": "Matches Played",
        "hours_played": "Hours Played",
        "win_pct": "Win Rate (%)",
        "top_tier_rate_pct": "Top-Tier Finish (%)",
        "top_mid_rate_pct": "Top-Mid Finish (%)",
        "avg_match_min": "Avg Match (min)",
    }

    Z = StandardScaler().fit_transform(fn[season_features])

    # 1. PCA
    pca = PCA(random_state=42).fit(Z)
    scores = pca.transform(Z)
    var_ratio = pca.explained_variance_ratio_
    cum_var = np.cumsum(var_ratio)

    print("=== UNSUPERVISED PART A: PCA ON 32 FORTNITE SEASONS ===")
    for i, (vr, cv) in enumerate(zip(var_ratio, cum_var), start=1):
        print(f"PC{i}: {vr:.1%} variance explained (cumulative: {cv:.1%})")

    loadings = pd.DataFrame(
        pca.components_[:2].T,
        index=[pretty_names[c] for c in season_features],
        columns=["PC1", "PC2"],
    ).round(3)
    print("\n=== PC1 & PC2 LOADINGS ===")
    print(loadings.to_string())

    # 2. K-Means sweep K = 2..7 (Elbow + Silhouette)
    ks = list(range(2, 8))
    wcss, sils = [], []
    for k in ks:
        km = KMeans(n_clusters=k, n_init=20, random_state=42).fit(Z)
        wcss.append(km.inertia_)
        sils.append(silhouette_score(Z, km.labels_))

    best_k = ks[int(np.argmax(sils))]
    print("\n=== K-MEANS SELECTION (SEASONS) ===")
    for k, w, s in zip(ks, wcss, sils):
        mark = " <-- peak silhouette" if k == best_k else ""
        print(f"K={k} | WCSS={w:6.2f} | Silhouette={s:.3f}{mark}")

    # Fit K=3 (matching 3 hypothesized lifecycle phases) and K=2 (Creator vs Post)
    km3 = KMeans(n_clusters=3, n_init=20, random_state=42).fit(Z)
    km2 = KMeans(n_clusters=2, n_init=20, random_state=42).fit(Z)
    fn["cluster_k3"] = km3.labels_
    fn["is_post_era"] = (fn["era"] == "Post_Creator_Era").astype(int)

    ari_3era = adjusted_rand_score(fn["era"], km3.labels_)
    ari_2era = adjusted_rand_score(fn["is_post_era"], km2.labels_)

    print(f"\nExternal Validation (Unhiding True Era Labels):")
    print(f"K=3 vs. 3 Lifecycle Eras ARI:           {ari_3era:.3f}")
    print(f"K=2 vs. Creator/Post-Creator Binary ARI: {ari_2era:.3f}")

    print("\n=== K=3 CLUSTER PROFILES (ORIGINAL UNITS) ===")
    profiles = fn.groupby("cluster_k3")[["matches", "hours_played", "win_pct", "top_tier_rate_pct", "avg_match_min"]].mean().round(2)
    profiles["n_seasons"] = fn.groupby("cluster_k3").size()
    print(profiles.to_string())

    print("\n=== CROSS-TAB: UNSUPERVISED CLUSTER (K=3) VS. HIDDEN ERA ===")
    print(pd.crosstab(fn["cluster_k3"], fn["era"]).to_string())

    # ============================================================
    # PART B: AGGREGATED GAMING SESSIONS (N_SESSIONS FROM 2,310 CLIPS)
    # ============================================================
    clips = pd.read_csv("data/processed/ml_clip_session_features.csv")
    sessions = (
        clips.groupby("session_id")
        .agg(
            session_clip_count=("session_clip_count", "first"),
            hour_sin=("hour_sin", "mean"),
            hour_cos=("hour_cos", "mean"),
            duration_sec=("duration_sec", "mean"),
            is_weekend=("is_weekend", "first"),
            is_post_creator=("is_post_creator", "max"),
        )
        .reset_index()
    )
    sess_cols = ["session_clip_count", "hour_sin", "hour_cos", "duration_sec", "is_weekend"]
    Z_sess = StandardScaler().fit_transform(sessions[sess_cols])
    km_sess = KMeans(n_clusters=2, n_init=20, random_state=42).fit(Z_sess)
    sil_sess = silhouette_score(Z_sess, km_sess.labels_)
    ari_sess = adjusted_rand_score(sessions["is_post_creator"], km_sess.labels_)
    print(f"\n=== UNSUPERVISED PART B: {len(sessions)} GAMING SESSIONS (K=2) ===")
    print(f"Session K=2 Silhouette: {sil_sess:.3f} | ARI vs. Hidden Post-Creator Label: {ari_sess:.3f}")

    # ============================================================
    # FIGURE 09: 2x2 PCA + K-MEANS DIAGNOSTICS
    # ============================================================
    fig = Figure(figsize=(14.5, 9.6))
    FigureCanvasAgg(fig)
    (ax1, ax2), (ax3, ax4) = fig.subplots(2, 2)

    # Top-Left: PCA 2D colored AFTERWARD by true hidden era
    era_palette = {
        "Prime_Creator_Era": ("#2563eb", "Prime Creator (n=7)"),
        "Channel_Decay_Era": ("#f59e0b", "Channel Decay (n=8)"),
        "Post_Creator_Era": ("#10b981", "Post-Creator (n=17)"),
    }
    for era_key, (color, label) in era_palette.items():
        mask = fn["era"] == era_key
        ax1.scatter(scores[mask, 0], scores[mask, 1], color=color, s=85, alpha=0.9, edgecolor="white", linewidth=0.8, label=label)
    ax1.axhline(0, color="#cbd5e1", linewidth=1, zorder=1)
    ax1.axvline(0, color="#cbd5e1", linewidth=1, zorder=1)
    ax1.set_xlabel(f"PC1 ({var_ratio[0]:.1%} variance: Volume vs. Efficiency)", fontweight="bold")
    ax1.set_ylabel(f"PC2 ({var_ratio[1]:.1%} variance: Match Survival)", fontweight="bold")
    ax1.set_title("PCA Projection of 32 Seasons (Colored by Hidden Era)", fontsize=11.5, fontweight="bold")
    ax1.legend(loc="best", fontsize=8.5)
    ax1.grid(True, alpha=0.25)

    # Top-Right: PC1 & PC2 Loadings
    y_idx = np.arange(len(loadings))
    h = 0.36
    ax2.barh(y_idx + h / 2, loadings["PC1"], height=h, color="#2563eb", alpha=0.85, label="PC1 Loadings")
    ax2.barh(y_idx - h / 2, loadings["PC2"], height=h, color="#7c3aed", alpha=0.85, label="PC2 Loadings")
    ax2.axvline(0, color="#0f172a", linewidth=1)
    ax2.set_yticks(y_idx)
    ax2.set_yticklabels(loadings.index, fontsize=9.5)
    ax2.set_xlabel("Loading Weight", fontweight="bold")
    ax2.set_title("What PC1 and PC2 Measure (Feature Loadings)", fontsize=11.5, fontweight="bold")
    ax2.legend(loc="lower right", fontsize=8.5)
    ax2.grid(True, axis="x", alpha=0.25)

    # Bottom-Left: Elbow (WCSS) + Silhouette
    ax3.plot(ks, wcss, color="#2563eb", marker="o", linewidth=2.2, label="WCSS (Inertia)")
    ax3.set_xlabel("Number of Clusters (K)", fontweight="bold")
    ax3.set_ylabel("Within-Cluster Sum of Squares (WCSS)", color="#1d4ed8", fontweight="bold")
    ax3.set_xticks(ks)
    ax3.grid(True, alpha=0.25)

    ax3_r = ax3.twinx()
    ax3_r.plot(ks, sils, color="#10b981", marker="s", linestyle="--", linewidth=2.2, label="Avg Silhouette")
    ax3_r.set_ylabel("Average Silhouette Score", color="#047857", fontweight="bold")
    ax3_r.set_ylim(0, max(sils) + 0.12)
    h1, l1 = ax3.get_legend_handles_labels()
    h2, l2 = ax3_r.get_legend_handles_labels()
    ax3.legend(h1 + h2, l1 + l2, loc="upper right", fontsize=8.5)
    ax3.set_title(f"Choosing K: Elbow & Silhouette (Peak K={best_k}, Sil={max(sils):.2f})", fontsize=11.5, fontweight="bold")

    # Bottom-Right: K=3 Unsupervised Clusters in PCA Space
    cluster_colors = ["#0ea5e9", "#8b5cf6", "#ea580c"]
    for c_id in sorted(fn["cluster_k3"].unique()):
        mask = fn["cluster_k3"] == c_id
        c_matches = fn.loc[mask, "matches"].mean()
        c_win = fn.loc[mask, "win_pct"].mean()
        ax4.scatter(
            scores[mask, 0],
            scores[mask, 1],
            color=cluster_colors[c_id],
            s=85,
            alpha=0.9,
            edgecolor="white",
            linewidth=0.8,
            label=f"Cluster {c_id} (n={mask.sum()}: {c_matches:.0f}m, {c_win:.1f}% win)",
        )
    ax4.axhline(0, color="#cbd5e1", linewidth=1, zorder=1)
    ax4.axvline(0, color="#cbd5e1", linewidth=1, zorder=1)
    ax4.set_xlabel(f"PC1 ({var_ratio[0]:.1%} variance)", fontweight="bold")
    ax4.set_ylabel(f"PC2 ({var_ratio[1]:.1%} variance)", fontweight="bold")
    ax4.set_title(f"Unsupervised K-Means (K=3) vs. True Eras (ARI = {ari_3era:.3f})", fontsize=11.5, fontweight="bold")
    ax4.legend(loc="best", fontsize=8.5)
    ax4.grid(True, alpha=0.25)

    fig.tight_layout(pad=1.6)
    out_path = FIG_DIR / "09_unsupervised_pca_kmeans.png"
    fig.savefig(out_path, dpi=180, bbox_inches="tight")
    print(f"\nSaved figure to {out_path}")


if __name__ == "__main__":
    main()