# Validation study

The goal is to show that ReadAloud Coach scores children the way a trained person would, and that it does not count dialect pronunciations as reading errors.

## 1. Collect recordings

- At least 20 clips, 30 to 60 seconds each, of someone reading one of the app's passages.
- Mix reading levels and include deliberate mistakes (skipped words, repeats, mumbling), a few readers who use African American English features, and some background noise.
- Record a child only with a parent's written permission. Otherwise use teen or adult volunteers and say so in the write-up.

## 2. Score them by hand (two people, separately)

1. In the app, open **Validation lab**, pick the passage, and click **Download human scoring sheet**.
2. Each rater fills in `human_status` for every word: `correct`, `error`, or `not-reached`. Follow standard ORF rules: substitutions and skips are errors; repeats, self-corrections and added words are not.
3. Put `yes` in `dialect_feature` when a word was read with a dialect pronunciation (for example "dis" for "this", "tes" for "test").
4. Do not compare notes until both sheets are done. Save them as `rater_a.csv` and `rater_b.csv`.

## 3. Score them with the app

In the Validation lab, upload all the audio files, then download `app_words.csv` (and `app_scores.csv` for the summary).

## 4. Compare

```bash
python validation/analyze.py rater_a.csv rater_b.csv app_words.csv
```

It reports human agreement (Cohen's kappa), WCPM error and correlation, word-level F1, and the dialect false-error rate with and without the dialect-fair check. Targets: WCPM error under 4, Pearson r over 0.90, F1 over 0.80.
