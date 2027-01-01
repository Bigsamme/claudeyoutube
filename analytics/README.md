# StrataCurious channel numbers

`strata_DATE.json`: one read-only pull from the channel's own YouTube Analytics. It holds the channel totals, every video's views, likes and comments, the days, traffic sources, countries and devices, and the audience curve of each video with at least 50 measured views.

- New pull: `python scripts/pull_details.py out/analytics/NAME.json` (needs the analytics sign-in in `secrets/`, which is never in this repository).
- Curves over the spoken words: `python night1/pipeline/retention.py --pull`.
- Live views are current. Watch time, engaged views, subscribers per video and curves run about two days behind.
