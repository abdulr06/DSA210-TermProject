import subprocess
import sys
from pathlib import Path

STEPS = [
    ("Parsing Fortnite Tracker telemetry", ["src/parse_fortnite_tracker.py"]),
    ("Building ML feature tables", ["src/prepare_ml_features.py"]),
    ("Running Phase 1 EDA & hypothesis tests", ["src/run_full_analysis.py"]),
    ("Running Phase 2 ML modeling & counterfactuals", ["src/run_ml_modeling.py"]),
    ("Running unseen-session error analysis", ["src/error_analysis.py"]),
    ("Exporting web showcase payload", ["src/export_showcase_data.py"]),
]


def main() -> None:
    root = Path(__file__).resolve().parent
    for label, cmd in STEPS:
        print(f"\n==> {label}...")
        subprocess.run([sys.executable, *cmd], cwd=root, check=True)
    print("\nPipeline completed successfully.")


if __name__ == "__main__":
    main()