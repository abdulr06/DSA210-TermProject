import unittest
from pathlib import Path
import pandas as pd

PROC = Path("data/processed")


class TestDataIntegrity(unittest.TestCase):
    def test_fortnite_seasons_schema_and_totals(self):
        df = pd.read_csv(PROC / "fortnite_seasons_clean.csv")
        self.assertEqual(len(df), 32)
        self.assertEqual(int(df["matches"].sum()), 8039)
        self.assertFalse(df[["season", "era", "matches", "win_pct"]].isna().any().any())
        self.assertTrue(((df["win_pct"] >= 0) & (df["win_pct"] <= 100)).all())

    def test_clip_session_features_and_target(self):
        df = pd.read_csv(PROC / "ml_clip_session_features.csv")
        self.assertEqual(len(df), 2310)
        self.assertIn("session_id", df.columns)
        self.assertFalse(df.isna().any().any())
        self.assertEqual(set(df["is_post_creator"].unique()), {0, 1})
        self.assertTrue(((df["hour"] >= 0) & (df["hour"] <= 23)).all())

    def test_youtube_features_and_no_missing_predictors(self):
        df = pd.read_csv(PROC / "ml_youtube_features.csv")
        self.assertEqual(len(df), 124)
        self.assertEqual(set(df["is_breakout_video"].unique()), {0, 1})
        feature_cols = [
            c for c in df.columns
            if c not in {"Video title", "Views", "Thumbnail click-through rate (%)", "is_breakout_video"}
        ]
        self.assertFalse(df[feature_cols].isna().any().any())

    def test_monthly_burnout_pre_break_window(self):
        df = pd.read_csv(PROC / "ml_monthly_burnout.csv")
        self.assertEqual(int(df["is_pre_break"].sum()), 14)
        self.assertFalse(df[["month", "views", "uploads", "highlight_share"]].isna().any().any())


if __name__ == "__main__":
    unittest.main()