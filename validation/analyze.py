"""
ReadAloud Coach validation study: compare app scoring with human scoring.

Inputs (CSV):
  rater_a.csv, rater_b.csv  Human scoring sheets from the Validation lab
                            ("Download human scoring sheet"). Columns:
                            file, passage, index, word, human_status, dialect_feature
                            human_status: correct | error | not-reached
                            dialect_feature: yes if the word was read with a
                            dialect pronunciation (leave blank otherwise)
  app_words.csv             From the Validation lab ("Download app_words.csv").
  human_times.csv           Optional. file, seconds  (reading time the humans timed)

Usage:
  python validation/analyze.py rater_a.csv rater_b.csv app_words.csv [human_times.csv]

Reports:
  1. Inter-rater agreement (percent agreement, Cohen's kappa) between the two humans
  2. WCPM mean absolute error and Pearson r, app vs. human consensus
  3. Word-level precision, recall and F1 for catching errors
  4. Dialect false-error rate with and without the dialect-fair check
Only the Python standard library is used.
"""
import csv
import math
import sys
from collections import defaultdict


def load(path):
    with open(path, newline="", encoding="utf-8") as f:
        return list(csv.DictReader(f))


def key(row):
    return (row["file"], int(row["index"]))


def norm_human(s):
    s = (s or "").strip().lower()
    if s in ("", "c", "correct", "1", "ok"):
        return "correct"
    if s in ("nr", "not-reached", "not reached"):
        return "not-reached"
    return "error"


def norm_app(s):
    s = (s or "").strip().lower()
    if s in ("correct", "dialect"):
        return "correct"
    if s == "not-reached":
        return "not-reached"
    return "error"


def cohen_kappa(a, b):
    labels = sorted(set(a) | set(b))
    n = len(a)
    po = sum(x == y for x, y in zip(a, b)) / n
    pe = sum((a.count(l) / n) * (b.count(l) / n) for l in labels)
    return (po - pe) / (1 - pe) if pe < 1 else 1.0, po


def pearson(x, y):
    n = len(x)
    if n < 2:
        return float("nan")
    mx, my = sum(x) / n, sum(y) / n
    sx = math.sqrt(sum((v - mx) ** 2 for v in x))
    sy = math.sqrt(sum((v - my) ** 2 for v in y))
    if sx == 0 or sy == 0:
        return float("nan")
    return sum((a - mx) * (b - my) for a, b in zip(x, y)) / (sx * sy)


def main(argv):
    if len(argv) < 4:
        print(__doc__)
        return 1
    rater_a = {key(r): r for r in load(argv[1])}
    rater_b = {key(r): r for r in load(argv[2])}
    app = {key(r): r for r in load(argv[3])}
    times = {r["file"]: float(r["seconds"]) for r in load(argv[4])} if len(argv) > 4 else {}

    shared = sorted(set(rater_a) & set(rater_b) & set(app))
    if not shared:
        print("No words in common. Check that file names and indexes match.")
        return 1

    # 1. Human agreement
    ha = [norm_human(rater_a[k]["human_status"]) for k in shared]
    hb = [norm_human(rater_b[k]["human_status"]) for k in shared]
    kappa, agree = cohen_kappa(ha, hb)
    print(f"Words compared: {len(shared)} across {len({k[0] for k in shared})} recordings")
    print("\n1. Human inter-rater agreement")
    print(f"   Percent agreement: {agree:.1%}")
    print(f"   Cohen's kappa:     {kappa:.3f}")

    # Consensus: where raters disagree, count it as an error only if both said so.
    consensus = {}
    for k, x, y in zip(shared, ha, hb):
        consensus[k] = x if x == y else ("not-reached" if "not-reached" in (x, y) else "correct")

    # 2. WCPM
    per_file = defaultdict(lambda: {"h": 0, "a": 0, "sec": None})
    for k in shared:
        f = k[0]
        if consensus[k] == "correct":
            per_file[f]["h"] += 1
        if norm_app(app[k]["app_status"]) == "correct":
            per_file[f]["a"] += 1
    app_secs = defaultdict(float)
    for k, r in app.items():
        if r.get("start_sec"):
            app_secs[k[0]] = max(app_secs[k[0]], float(r["start_sec"]))
    hw, aw = [], []
    for f, v in sorted(per_file.items()):
        sec = times.get(f) or app_secs.get(f) or 60.0
        hw.append(v["h"] * 60 / sec)
        aw.append(v["a"] * 60 / sec)
    mae = sum(abs(a - b) for a, b in zip(hw, aw)) / len(hw)
    print("\n2. Words correct per minute (app vs. human consensus)")
    print(f"   Mean absolute error: {mae:.2f} WCPM   (target: under 4)")
    print(f"   Pearson r:           {pearson(hw, aw):.3f}   (target: over 0.90)")

    # 3. Error detection
    tp = fp = fn = 0
    for k in shared:
        if consensus[k] == "not-reached":
            continue
        h_err = consensus[k] == "error"
        a_err = norm_app(app[k]["app_status"]) == "error"
        tp += h_err and a_err
        fp += a_err and not h_err
        fn += h_err and not a_err
    prec = tp / (tp + fp) if tp + fp else float("nan")
    rec = tp / (tp + fn) if tp + fn else float("nan")
    f1 = 2 * prec * rec / (prec + rec) if prec and rec else float("nan")
    print("\n3. Catching real errors (word level)")
    print(f"   Precision {prec:.3f}  Recall {rec:.3f}  F1 {f1:.3f}   (target F1: over 0.80)")

    # 4. Dialect fairness
    dialect_words = [k for k in shared if (rater_a[k].get("dialect_feature") or rater_b[k].get("dialect_feature") or "").strip().lower() in ("yes", "y", "1", "x")]
    if dialect_words:
        strict = sum(norm_app(app[k].get("app_status_strict")) == "error" for k in dialect_words)
        fair = sum(norm_app(app[k]["app_status"]) == "error" for k in dialect_words)
        n = len(dialect_words)
        print("\n4. Dialect words wrongly counted as errors")
        print(f"   {n} words read with a dialect feature (marked by human raters)")
        print(f"   Standard scoring:          {strict}/{n} = {strict / n:.1%}")
        print(f"   With dialect-fair check:   {fair}/{n} = {fair / n:.1%}")
    else:
        print("\n4. No words were marked with dialect_feature = yes, so fairness was not measured.")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
