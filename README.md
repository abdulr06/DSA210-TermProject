# Why Do Gaming Creators Quit?
### An 8-Year Look at Gameplay Performance, Clipping Habits, and YouTube Analytics (2018-2026)

**Course:** DSA210 - Introduction to Data Science (Fall 2026)  
**Author:** Abdul Rehman Muhammad (36077)  
**Interactive Showcase:** [Live Vercel Dashboard]([dsa210-project-36077.ve](https://dsa210-project-36077.vercel.app/)) *(Next.js + Tailwind app in `web/`)*  
**Notebooks:** [01 - EDA & Hypothesis Tests](notebooks/01_eda_and_hypothesis_tests.ipynb) | [02 - Machine Learning & Counterfactuals](notebooks/02_ml_modeling.ipynb)

---

## Overview

Between November 2019 and November 2023, I ran a Fortnite gaming channel on YouTube. Like a lot of small creators, I uploaded consistently at first, hit a peak, slowed down, and eventually stopped posting altogether, even though I kept playing the game for years afterward.

To find out what actually caused the channel to die, I combined three personal datasets covering 8 years of activity:
- **2,769 local gameplay clips** (`2,310` playable, saved between Sep 2018 and Nov 2026)
- **32 seasons of Fortnite Tracker stats** (`8,039` matches and `1,117` hours played)
- **4 years of YouTube Studio analytics** (`130` total videos, `124` dated uploads, and `16,761` views)

The goal was to test three explanations for why I quit: getting worse at the game, getting punished by the YouTube algorithm, or burning out from the work of hunting clips and editing videos.

### Main Findings
- **Playing for content hurt my win rate ($p = 0.0222$):** My seasonal win rate rose from **8.04%** during my active YouTube prime (`Ch.2 S2-S8`) to **13.23%** after I quit (`Ch.4 OG-Ch.7 S5`). Match volume did not explain this jump ($r = -0.174, p = 0.3413$).
- **Uploads dropped before views did ($p = 0.0001$):** Change-point detection pins the exact drop in upload consistency to **December 2020**. Monthly uploads from the previous month strongly correlate with the next month's views ($r = 0.739, p < 0.0001$), pointing to upload fatigue rather than sudden algorithmic drop-off.
- **High-effort videos worked best even after adjusting for confounders:** Edited highlights (`n = 24`) pulled `140.0` median views vs. `83.0` for casual uploads (`n = 95`). Controlling for pre-upload title styling and upload cadence trims the naive `+69.1` mean view gap to **`+44.3` to `+51.0` views** (Outcome Model and Hajek IPW), confirming a genuine format lift.
- **My play schedule changed completely after quitting:** Afternoon (`13:00-15:00`) and late-night (`22:00`) clip-grinding spikes disappeared after November 2023. Almost all play moved into a single evening window (`17:00-21:00`).
- **Machine learning and unsupervised checks agree on the shift:** Random Forest separates Creator vs. Post-Creator sessions at `0.969` clip-level AUC (`0.711` on unseen sessions; `0.703` without file size), and tuning the cutoff to `t = 0.18` lifts unseen-session recall from `0.299` to `0.734`. Without seeing any dates, PCA + K-Means independently recover the grind-vs.-efficiency axis (`52.2%` PC1 variance; `0.374` binary ARI).

---

## 1. Did Making Content Hurt In-Game Performance?

To test whether hunting for flashy clips dragged down my match results, I split all 32 tracked Fortnite seasons (`Ch.2 S2` through `Ch.7 S5`) into three periods:

| Era | Season Span | Seasons | Total Matches | Avg Matches / Season | Hours Played | Mean Win % | Mean Top-Tier Finish % |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **1. Prime Creator** | Ch.2 S2 - Ch.2 S8 *(Feb 2020 - Dec 2021)* | 7 | **3,446** | **492.3** | **490.6h** | **8.04%** | 22.11% |
| **2. Channel Decay** | Ch.3 S1 - Ch.4 S4 *(Dec 2021 - Nov 2023)* | 8 | 2,223 | 277.9 | 335.9h | 9.71% | 24.94% |
| **3. Post-Creator** | Ch.4 OG - Ch.7 S5 *(Nov 2023 - Nov 2026)* | 17 | 2,370 | 139.4 | 290.6h | **13.23%** | **31.22%** |

- **Kruskal-Wallis test across all 3 eras (Win %):** $H = 6.803, p = 0.0333$
- **Mann-Whitney U test (Prime Creator vs. Post-Creator Win %):** $U = 23.0, p = 0.0222$
- **Spearman correlation (Matches Played vs. Win %):** $r = -0.174, p = 0.3413$

Even though I played far fewer matches per season after quitting YouTube, my win rate and top-tier placement rate both climbed significantly. Playing to win is very different from taking risky fights just to record a highlight clip.

![32-Season Gameplay Volume and Win Efficiency](figures/01_creator_burden_seasons.png)

---

## 2. Did Views Fall First, or Did Uploads?

Using daily and monthly YouTube Studio logs (`Nov 1, 2019 - Nov 1, 2023`), I checked whether audience interest died on its own or followed my drop in posting frequency:

- **Same-month uploads vs. views (Spearman):** $r = 0.916, p < 0.0001$
- **Prior-month uploads ($t-1$) vs. current views ($t$) (Spearman):** $r = 0.739, p < 0.0001$
- **Structural break in monthly uploads (SSE change-point + Mann-Whitney U):** **`2020-12`** ($p = 0.0001$)

Upload frequency broke in December 2020, well before total channel views flattened out. The channel slowed down because I stopped feeding it uploads.

![YouTube Channel Trajectory](figures/02_youtube_burnout_timeline.png)

---

## 3. Video Formats and Daily Play Times

### Video Performance by Format (`N = 124` dated uploads)

| Video Format | Videos | Median Views | Mean Views | Median Watch Time (hrs) | Median CTR (%) |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Edited Highlights / Montages** | 24 | **140.0** | 176.58 | 2.69 | **9.36%** |
| **Long-Form / League Streams** | 5 | 106.0 | **251.60** | **11.18** | 6.02% |
| **Casual / Unedited Uploads** | 95 | 83.0 | 107.48 | 2.99 | 8.68% |

Edited highlights earned the best median views and click-through rate, but they also took the most time to produce. As burnout set in, I leaned heavily on quick, unedited uploads that performed worse.

### Shift in Hourly Clipping Habits (`N = 2,310` playable clips)
Comparing clip timestamps before and after November 2, 2023 shows a clear routine shift. During the YouTube years, clipping spiked in the afternoon (`13:00-15:00`) and late at night (`22:00`). After quitting, play settled into a regular evening slot (`17:00-21:00`).

![Gaming Session Circadian Shift](figures/03_clip_circadian_shift.png)

---

## 4. Machine Learning & Counterfactual Modeling

To test how distinct my Creator and Post-Creator play sessions actually are, and to estimate what burnout cost the channel in views, I trained several supervised models using 5-fold stratified cross-validation (`notebooks/02_ml_modeling.ipynb`).

### Classifying Creator vs. Post-Creator Play Sessions (`N = 2,310` clips)
Each playable clip was grouped into a session (using a 45-minute gap threshold) and described using time of day (`hour`, `hour_sin`, `hour_cos`), day of week, weekend indicator, clip duration, file size, session clip count, and time since the previous clip.

| Model | Accuracy | Precision | Recall | F1-Score | ROC-AUC |
| :--- | :---: | :---: | :---: | :---: | :---: |
| Dummy Baseline (Majority Class) | 0.735 | 0.000 | 0.000 | 0.000 | 0.500 |
| Logistic Regression (Scaled) | 0.755 | 0.647 | 0.180 | 0.280 | 0.716 |
| Decision Tree (Pruned, `max_depth=4`) | 0.824 | 0.669 | 0.668 | 0.668 | 0.900 |
| k-NN (`k=25`, Scaled) | 0.889 | 0.802 | 0.773 | 0.787 | 0.954 |
| **Random Forest (200 trees)** | **0.901** | **0.831** | **0.788** | **0.808** | **0.969** |

Linear models struggled (`0.280` F1) because the difference between eras is non-linear (for example, post-creator play sits inside a middle evening window rather than strictly earlier or later). Both **k-NN (`0.954` AUC)** and **Random Forest (`0.969` AUC)** picked up those patterns cleanly.

![ROC Curves and Tree Pruning](figures/04_ml_regime_roc_and_pruning.png)
![Interpretable Decision Tree Rules](figures/05_interpretable_regime_tree.png)

Looking at the Random Forest confusion matrix and feature importances confirms strong precision (`0.831`) and recall (`0.788`) on post-creator sessions. The model relies most on **clips per session** (`32.9%`), **time of day** (`29.1%` combined across hour and cyclical sine/cosine encodings), **clip file size** (`13.9%`), and **day of week** (`10.4%`), with **clip duration** (`8.8%`) playing a secondary role.

![Random Forest Confusion Matrix and Feature Importances](figures/07_rf_diagnostics.png)

### Robustness Checks: Unseen Sessions, File-Size Ablation & Threshold Tuning
Because clips recorded in the same gaming session share `session_clip_count` and similar timestamps, standard clip-level 5-fold CV can leak session identity across folds. To test true out-of-session generalization and check whether recording bitrate changes (`file_size_mb`) confounded the model, I re-ran evaluation using 5-fold `StratifiedGroupKFold` grouped by `session_id`:

| Model | Clip-Level CV AUC | Unseen-Session CV AUC | Unseen-Session CV (No File Size) AUC | Unseen-Session F1 (No File Size) |
| :--- | :---: | :---: | :---: | :---: |
| Dummy Baseline | 0.500 | 0.500 | 0.500 | 0.000 |
| Logistic Regression (Scaled) | 0.716 | 0.602 | 0.597 | 0.198 |
| k-NN (`k=25`, Scaled) | 0.954 | 0.645 | 0.643 | 0.386 |
| Decision Tree (Pruned, `max_depth=4`) | 0.900 | 0.671 | 0.662 | **0.483** |
| **Random Forest (200 trees)** | **0.969** | **0.711** | **0.703** | 0.382 |

Three findings stand out from these checks:
- **Real signal on unseen sessions:** Grouping by session lowers Random Forest AUC from `0.969` to `0.711`, showing that standard clip-level splitting inflates scores via shared sessions while still confirming a meaningful behavioral shift on unseen sessions (`0.711` vs. `0.500` baseline).
- **Not driven by bitrate drift:** Dropping `file_size_mb` changes Random Forest AUC by less than `0.01` (`0.711` to `0.703`, with accuracy rising slightly from `0.745` to `0.753`).
- **Error analysis and threshold tuning (`src/error_analysis.py`, `src/run_timeseries_and_threshold.py`):** At the default `t = 0.50` cutoff, `590` clips (`25.5%`) are misclassified (`429` False Negatives vs. `161` False Positives), clustering in the November 2023 transition (`274` clips) and bursty post-creator months like March 2024 (`104` clips). Because Creator Era is `73.5%` of clips, lowering the decision threshold to **`t = 0.18`** lifts unseen-session recall from **`0.299` to `0.734`** and F1 from **`0.383` to `0.539`**, cutting False Negatives from `429` to `163`.

### Predicting Video Breakouts (`>= 100` Views, `N = 124` videos)
I also tested whether pre-upload metadata alone (upload cadence, rolling 30-day upload count, title length, capitalization/exclamation marks, and video format) can predict whether an upload crosses 100 views:

| Model | Accuracy | Precision | Recall | F1-Score | ROC-AUC |
| :--- | :---: | :---: | :---: | :---: | :---: |
| Dummy Baseline (Majority Class) | 0.524 | 0.000 | 0.000 | 0.000 | 0.500 |
| Logistic Regression (Scaled) | 0.695 | 0.704 | 0.615 | 0.645 | 0.753 |
| **k-NN (`k=7`, Scaled)** | **0.710** | 0.738 | 0.632 | 0.662 | **0.802** |
| Decision Tree (Pruned, `max_depth=3`) | 0.702 | **0.740** | **0.667** | **0.667** | 0.776 |
| Random Forest (200 trees) | 0.687 | 0.683 | 0.667 | 0.657 | 0.765 |

Every model beats the `52.4%` majority baseline by roughly `16-19` percentage points, showing that upload consistency and format genuinely matter. Predicting individual video performance (`0.802` best AUC) is noisier than classifying play sessions because thumbnails and YouTube recommendations are outside the feature set, and on a small dataset (`N = 124`), lower-variance models (`k-NN` and a shallow pruned tree) slightly edge out Random Forest.

### Counterfactual "What-If" Growth Simulation (Ridge Regression)
Using the 14 months before the December 2020 cadence break (`Nov 2019 - Dec 2020`), I fit a Ridge Regression model on monthly uploads, highlight share, and lagged views/uploads. I then simulated what the channel would have reached by November 2023 across three sustained posting cadences:

- **Actual cumulative views (Nov 2023):** `16,761`
- **Conservative cadence (`6` uploads/mo, `20%` highlights):** `29,656` (`+12,895` / `+76.9%`)
- **Baseline Prime cadence (`8` uploads/mo, `30%` highlights):** `35,207` (`+18,446` / `+110.1%`)
- **Aggressive cadence (`10` uploads/mo, `35%` highlights):** `40,795` (`+24,034` / `+143.4%`)

![Counterfactual Channel Growth](figures/06_counterfactual_channel_growth.png)

---

## 5. Causal Inference, Unsupervised Discovery & Time-Series Validation

To go beyond raw correlations and standard cross-validation, I added three focused extensions covering causal adjustment, unsupervised structure, and chronological forecasting diagnostics.

### 5.1 Causal Effect of Video Format (`src/run_causal_analysis.py`)
Comparing raw views between Edited Highlights (`T = 1, n = 24`) and Casual Uploads (`T = 0, n = 95`, excluding the 5 multi-hour league streams) risks selection bias. I estimated propensity scores $e(x) = P(T=1 \mid X)$ using only pre-treatment confounders (`rolling_30d_uploads`, `days_since_prev_upload`, `title_length`, `has_exclamation_or_caps`, `is_weekend`), while deliberately excluding post-treatment mediators (`Thumbnail CTR` and `Watch Time`).

| Estimator | Estimated ATE (Extra Views) | Notes / 95% Bootstrap CI |
| :--- | :---: | :--- |
| Naive Difference (Unadjusted) | `+69.1` | Confounded by title hype (`\|SMD\| = 0.740` on caps/exclamation) |
| 1-NN Propensity Matching | `+26.7` | Nearest propensity-score twin across `N = 119` uploads |
| **Hajek IPW (Stabilized)** | **`+51.0`** | **95% CI `[+19.2, +94.0]`** (unnormalized IPW: `+70.2`) |
| **Outcome Model (T-Learner OLS)** | **`+44.3`** | **95% CI `[-9.8, +91.6]`** |

Propensity scores overlap across `[0.056, 0.634]` (treated) and `[0.033, 0.492]` (control), and IPW cuts title-hype imbalance from `0.740` to `0.167` (`title_length`: `0.244` to `0.043`; upload gap: `0.113` to `0.060`). Roughly a quarter to a third of the raw `+69.1` view advantage comes from title styling and cadence confounding, leaving a real positive effect from editing highlights.

![Causal Inference Diagnostics](figures/08_causal_video_format.png)

### 5.2 Unsupervised Regime Discovery: PCA & K-Means (`src/run_unsupervised_analysis.py`)
Hiding all dates and era labels across the 32 standardized Fortnite seasons, **PCA** independently recovers the **Creator Burden** axis on **PC1 (`52.2%` variance)**, which loads negatively on grind volume (`matches -0.449`, `hours -0.445`) and positively on efficiency (`top-tier +0.495`, `top-mid +0.474`, `win % +0.355`). Together, PC1 and PC2 (`avg match length +0.608`) explain **`77.1%`** of seasonal variance.

| K-Means Cluster (`K = 3`) | Seasons | Avg Matches | Avg Hours | Mean Win % | Top-Tier % | Hidden Era Breakdown |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| **Heavy Grind** | 8 | `565.0` | `82.6h` | `7.88%` | `22.05%` | 5 Prime, 3 Decay, **0 Post** |
| **Transitional** | 18 | `169.9` | `21.1h` | `10.95%` | `26.70%` | 2 Prime, 4 Decay, 12 Post |
| **Peak Efficiency** | 6 | `76.8` | `12.6h` | `16.47%` | `37.99%` | **0 Prime**, 1 Decay, 5 Post |

Peak silhouette lands at **`K = 2` (`0.325`)**, matching the hidden Creator vs. Post-Creator split at **`ARI = 0.374`** (`K = 3` achieves `0.296` silhouette and `ARI = 0.195` across all three eras). As a negative control, running `K = 2` K-Means on the `306` aggregated gaming sessions produces `0.302` silhouette but **`ARI = 0.000`** against the burnout cutoff—showing that unsupervised session clusters follow dominant spread (like session size and weekend timing) rather than quitting YouTube, which explains why supervised modeling was necessary at the clip level.

![Unsupervised PCA and K-Means Discovery](figures/09_unsupervised_pca_kmeans.png)

### 5.3 Chronological Time-Series Validation & Residual Checks (`src/run_timeseries_and_threshold.py`)
Evaluating monthly view forecasting with a non-shuffled 5-fold **`TimeSeriesSplit`** (`40` out-of-sample months) confirms that Ridge beats every naive baseline decisively:

| Forecasting Model | OOS MAE (Views/Mo) | OOS RMSE | OOS $R^2$ |
| :--- | :---: | :---: | :---: |
| Mean Baseline | `408.5` | `495.3` | `-0.267` |
| Naive (Last Training Month) | `385.4` | `527.9` | `-0.439` |
| 1-Step Naive (Lag-1 Views) | `261.0` | `404.8` | `0.154` |
| **Ridge Regression** | **`189.3`** | **`291.6`** | **`0.561`** |

On the 14-month pre-break window, Ridge reaches **`MAE = 104.3`** (vs. `378.7` mean baseline, `RMSE = 118.7`, $R^2 = 0.943$), and its residuals pass the **Ljung-Box white-noise test** ($Q = 6.85, p = 0.1439$), leaving no significant autocorrelation unmodeled. Checking all `1,462` daily rows in `Totals.csv` also rules out weekday seasonality (Kruskal-Wallis $H = 5.008, p = 0.5428$, with daily means steady between `9.8` on Fridays and `13.0` on Thursdays).

![Time-Series Diagnostics and Threshold Sweep](figures/10_timeseries_and_threshold.png)

---

## 6. Data Sources & Bias Controls

| Dataset | Time Span | Path in Repo | Size |
| :--- | :--- | :--- | :--- |
| **YouTube Studio Analytics** | Nov 2019 - Nov 2023 | `data/raw/youtube/` | `130` videos (`124` dated), `1,462` daily rows |
| **Local Gameplay Clips** | Sep 2018 - Nov 2026 | `data/processed/clips_metadata.csv` | `2,769` clips (`2,310` playable) |
| **Fortnite Tracker Seasons** | Feb 2020 - Nov 2026 | `data/processed/fortnite_seasons_clean.csv` | `32` seasons, `8,039` matches |

**Handling Logging Bias:**  
I only started saving local clips consistently in 2023 (`2,295` clips saved in 2023 vs. `172` across 2020-2022). Because of that, raw clip counts cannot be used to measure total playtime over the years. Instead, I used **Fortnite Tracker match counts** to measure gameplay volume across 2020-2026, and normalized the playable clips within each era (`% share by hour`) to study play-time patterns.

---

## 7. Limitations

- **Single-person dataset:** Everything here comes from one creator's history. Specific cutoffs (like clips per session or evening play hours) describe my habits, not every gaming creator.
- **Small sample sizes at the video and season level:** While the clip dataset is large (`N = 2,310`), seasonal telemetry (`N = 32`) and dated videos (`N = 124`) are small. I used non-parametric tests, 5-fold cross-validation, and bootstrap confidence intervals to avoid overfitting.
- **Unobserved confounders in observational causal estimates:** Adjusting for title cues and upload cadence closes observed backdoors, but unmeasured factors like custom thumbnail quality or Fortnite season hype could still bias the video-format ATE.
- **Static algorithm assumption in the counterfactual:** The Ridge Regression simulation assumes YouTube's recommendation behavior stayed roughly constant from 2021 to 2023 and does not account for shifts in Fortnite's broader popularity.
- **Session-level generalization gap:** Clip-level CV reaches `0.969` AUC because clips from the same session share session features; stricter session-grouped CV drops AUC to `0.711` (`0.703` without file size), which is the more realistic estimate for classifying brand-new gaming sessions.

---

### 8. Responsible Data Science & Privacy Checklist

| Step | Project Audit |
| :--- | :--- |
| **Ask** | Exploratory single-creator study; no third parties are scored, ranked, or affected by predictions. |
| **Collect & Consent** | 100% personal, self-owned logs (YouTube Studio, Fortnite Tracker, local capture folder). No third-party usernames, voice audio, or video files are published; `k`-anonymity, differential privacy, and IRB review do not apply to single-subject self-tracking. *(Note: `source_root` in `clips_metadata.csv` retains local Windows folder paths referencing the author's own name.)* |
| **Explore (Dropped Rows)** | `459` corrupted/unplayable clips dropped from `2,769` total (`2,310` kept); `6` undated rows dropped from `130` YouTube videos (`124` kept); `5` multi-hour league streams excluded from the binary causal format test (`N = 119`) for a single clear treatment. |
| **Model (Proxy Features)** | `file_size_mb` acts as a proxy for recording era/bitrate; dropping it changes unseen-session RF AUC minimally (`0.711` → `0.703`), ruling out bitrate drift as the main driver. |
| **Evaluate (Calibration & Drift)** | Leak-free `StratifiedGroupKFold` and `TimeSeriesSplit` prevent peek-ahead bias. Unseen-session RF calibration (`src/run_ethics_calibration_audit.py`): Brier = `0.1818` vs. `0.1947` constant baseline (`ECE = 0.0675`). Bins `0.2–0.8` align within `0.019–0.032`, while `[0.8, 1.0]` (`n = 31`, `1.3%` of clips) exhibits extreme overconfidence (`0.843` predicted vs. `0.032` actual Post-Creator), highlighting false certainty on outlier Creator-era sessions. |
| **Evaluate (Subgroup Errors)** | Moving from `t = 0.50` to `t = 0.18` narrows the Creator vs. Post-Creator error gap from **`0.095` vs. `0.701`** (`60.6 pp`) to **`0.356` vs. `0.266`** (`9.0 pp`). Weekday/weekend error stays balanced (`0.263` vs. `0.242` at `t = 0.50`; `0.345` vs. `0.308` at `t = 0.18`), while `17–21` Evening (`0.451` → `0.409`) and `00–11` Morning (`0.410` → `0.484`) carry the highest error rates; `22–23` Late shifts from `0.040` to `0.317`. Fortnite meta/SBMM changes and YouTube algorithm shifts represent unmodeled concept drift over 2018–2026. |
| **Communicate (Null Results)** | All tests—including null/non-significant results (match volume vs. win rate `p = 0.3413`, weekday seasonality `p = 0.5428`, session K-Means `ARI = 0.000`, Outcome Model CI `[-9.8, +91.6]`)—are reported transparently without selective omission. |
| **Reproduce** | Fixed `random_state=42` across scripts, pinned `requirements.txt`, MIT `LICENSE`, and 1-command `python run_pipeline.py` runner. |

---

## 9. How to Reproduce

All processed CSVs are included in `data/processed/`. You can reproduce the full pipeline—all statistical tests, ML models, causal/unsupervised/time-series extensions, figures `01`–`10`, and the web JSON export—with one command:

```bash
# 1. Install Python dependencies
pip install -r requirements.txt

# 2. Run the full end-to-end pipeline (rebuilds tables, figures 01-10, error log, and web payload)
python run_pipeline.py

# 3. Verify dataset schemas and integrity constraints
python -m unittest discover -s tests -v
```

*(Optional: run `python src/extract_clip_metadata.py` only if you have the raw local video archive; individual scripts in `src/` can also be executed standalone.)*

### Running the Interactive Web Showcase Locally (`web/`)
```bash
cd web
npm install
npm run dev
```