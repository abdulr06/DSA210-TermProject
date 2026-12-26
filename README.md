# Why Do Gaming Creators Quit?
### An 8-Year Look at Gameplay Performance, Clipping Habits, and YouTube Analytics (2018-2026)

**Course:** DSA210 - Introduction to Data Science (Fall 2026)  
**Author:** Abdul Rehman Muhammad (36077)  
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
- **High-effort videos worked best, but I stopped making them:** Edited highlights and montages (`n = 24`) pulled the highest median views (`140.0`) and click-through rate (`9.36%`). Casual unedited uploads (`n = 95`) made up over three-quarters of my dated videos, yet earned 41% fewer median views (`83.0`).
- **My play schedule changed completely after quitting:** Afternoon (`13:00-15:00`) and late-night (`22:00`) clip-grinding spikes disappeared after November 2023. Almost all play moved into a single evening window (`17:00-21:00`).
- **Machine learning separates Creator vs. Post-Creator sessions (`0.969` clip-level AUC; `0.711` on unseen sessions):** Across 9 clip and session features, session clip density and time of day distinguish the two eras, and the unseen-session signal holds (`0.703` AUC) even after dropping file size.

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

### Robustness Checks: Unseen Sessions & File-Size Ablation
Because clips recorded in the same gaming session share `session_clip_count` and similar timestamps, standard clip-level 5-fold CV can leak session identity across folds. To test true out-of-session generalization and check whether recording bitrate changes (`file_size_mb`) confounded the model, I re-ran evaluation using 5-fold `StratifiedGroupKFold` grouped by `session_id`:

| Model | Clip-Level CV AUC | Unseen-Session CV AUC | Unseen-Session CV (No File Size) AUC | Unseen-Session F1 (No File Size) |
| :--- | :---: | :---: | :---: | :---: |
| Dummy Baseline | 0.500 | 0.500 | 0.500 | 0.000 |
| Logistic Regression (Scaled) | 0.716 | 0.602 | 0.597 | 0.198 |
| k-NN (`k=25`, Scaled) | 0.954 | 0.645 | 0.643 | 0.386 |
| Decision Tree (Pruned, `max_depth=4`) | 0.900 | 0.671 | 0.662 | **0.483** |
| **Random Forest (200 trees)** | **0.969** | **0.711** | **0.703** | 0.382 |

Two useful takeaways stand out. First, grouping by session lowers Random Forest AUC from `0.969` to `0.711`, showing that standard clip-level splitting inflates accuracy by recognizing shared sessions, while still confirming a real behavioral shift on completely unseen sessions (`0.711` vs. `0.500` baseline). Second, dropping `file_size_mb` changes Random Forest AUC by less than `0.01` (`0.711` to `0.703`, with accuracy rising slightly from `0.745` to `0.753`), ruling out capture-bitrate drift as the main driver. Error analysis (`src/error_analysis.py`) shows that the `590` unseen-session misclassifications (`25.5%` of clips) cluster heavily in the November 2023 transition month (`75.3%` error rate) and bursty post-creator months like March 2024 (`90.4%`), reflecting the `73.5%` Creator-era class majority rather than poor separation during active creator play.

### Predicting Video Breakouts (`>= 100` Views, `N = 124` videos)
I also tested whether pre-upload metadata alone (upload cadence, rolling 30-day upload count, title length, capitalization/exclamation marks, and video format) can predict whether an upload crosses 100 views:

| Model | Accuracy | Precision | Recall | F1-Score | ROC-AUC |
| :--- | :---: | :---: | :---: | :---: | :---: |
| Dummy Baseline (Majority Class) | 0.524 | 0.000 | 0.000 | 0.000 | 0.500 |
| Logistic Regression (Scaled) | 0.695 | 0.704 | 0.615 | 0.645 | 0.753 |
| **k-NN (`k=7`, Scaled)** | **0.710** | 0.738 | 0.632 | 0.662 | **0.802** |
| Decision Tree (Pruned, `max_depth=3`) | 0.702 | **0.740** | **0.667** | **0.667** | 0.776 |
| Random Forest (200 trees) | 0.687 | 0.683 | 0.667 | 0.657 | 0.765 |

Every model beats the `52.4%` majority baseline by roughly `16-19` percentage points, showing that upload consistency and format genuinely matter. Two patterns stand out: predicting individual video performance (`0.802` best AUC) is noticeably noisier than classifying play sessions (`0.969` AUC) because thumbnails and YouTube recommendations are outside the feature set, and on a small dataset (`N = 124`), lower-variance models (`k-NN` and a shallow pruned tree) slightly edge out Random Forest.

### Counterfactual "What-If" Growth Simulation (Ridge Regression)
Using the 14 months before the December 2020 cadence break (`Nov 2019 - Dec 2020`), I fit a Ridge Regression model on monthly uploads, highlight share, and lagged views/uploads. I then simulated what the channel would have reached by November 2023 if I had kept up a steady Prime cadence (`8` uploads/month, `30%` edited highlights):

- **Actual cumulative views (Nov 2023):** `16,761`
- **Conservative cadence (`6` uploads/mo, `20%` highlights):** `29,656` (`+12,895` / `+76.9%`)
- **Baseline Prime cadence (`8` uploads/mo, `30%` highlights):** `35,207` (`+18,446` / `+110.1%`)
- **Aggressive cadence (`10` uploads/mo, `35%` highlights):** `40,795` (`+24,034` / `+143.4%`)

![Counterfactual Channel Growth](figures/06_counterfactual_channel_growth.png)

---

## 5. Data Sources & Bias Controls

| Dataset | Time Span | Path in Repo | Size |
| :--- | :--- | :--- | :--- |
| **YouTube Studio Analytics** | Nov 2019 - Nov 2023 | `data/raw/youtube/` | `130` videos (`124` dated), `1,462` daily rows |
| **Local Gameplay Clips** | Sep 2018 - Nov 2026 | `data/processed/clips_metadata.csv` | `2,769` clips (`2,310` playable) |
| **Fortnite Tracker Seasons** | Feb 2020 - Nov 2026 | `data/processed/fortnite_seasons_clean.csv` | `32` seasons, `8,039` matches |

**Handling Logging Bias:**  
I only started saving local clips consistently in 2023 (`2,295` clips saved in 2023 vs. `172` across 2020-2022). Because of that, raw clip counts cannot be used to measure total playtime over the years. Instead, I used **Fortnite Tracker match counts** to measure gameplay volume across 2020-2026, and normalized the playable clips within each era (`% share by hour`) to study play-time patterns.

---

## 6. Limitations

- **Single-person dataset:** Everything here comes from one creator's history. Specific cutoffs (like clips per session or evening play hours) describe my habits, not every gaming creator.
- **Small sample sizes at the video and season level:** While the clip dataset is large (`N = 2,310`), seasonal telemetry (`N = 32`) and dated videos (`N = 124`) are small. I used non-parametric tests and 5-fold stratified cross-validation to avoid overfitting.
- **Static algorithm assumption in the counterfactual:** The Ridge Regression simulation assumes YouTube's recommendation behavior stayed roughly constant from 2021 to 2023 and does not account for shifts in Fortnite's broader popularity.
-  **Session-level generalization gap:** Clip-level CV reaches `0.969` AUC because clips from the same session share session features; stricter session-grouped CV drops AUC to `0.711` (`0.703` without file size), which is the more realistic estimate for classifying brand-new gaming sessions.

---

## 7. How to Reproduce

All processed CSVs are included in `data/processed/`, so you can rerun the full analysis and ML pipeline directly:

```bash
# 1. Install dependencies
pip install -r requirements.txt

# 2. (Optional) Rebuild processed tables from raw exports
# python src/extract_clip_metadata.py   # requires local raw video archive
python src/parse_fortnite_tracker.py

# 3. Build ML feature tables
python src/prepare_ml_features.py

# 4. Run Phase 1 statistical tests and regenerate figures 01-03
python src/run_full_analysis.py

# 5. Run Phase 2 ML models, diagnostics, and counterfactuals (figures 04-07)
python src/run_ml_modeling.py

# 6. Run unseen-session error analysis and export web showcase payload
python src/error_analysis.py
python src/export_showcase_data.py

# 7. Verify dataset schemas and integrity constraints
python -m unittest discover -s tests -v
```
