# Jab-a-Mole V2 (test version)

The new courtyard look from the owner's build kit (2026-12-02), built as a copy. The original game in `source/jab/` and `/jab-a-mole/` is kept unchanged for reference.

- Edit `source/jab-v2/jab2.src.html`, then run `python3 source/jab-v2/build.py`. It writes `jab-a-mole-v2/index.html` and copies the pictures and the opening video beside it.
- New art lives in `source/jab-v2/assets/`. The ninja and Grandma come from `source/assets/` (the owner's originals, unchanged).
- Same game rules, speeds and body reader as the original. Differences: the mirror fades into the courtyard during play, gloves follow the hands, the first ninja stays 1.5x longer on the door side, wooden taps and ink puff on hits, a rare time-card gag on the Play Again screen (8% after the second game, once a session; force it with `#test-egg`).
- Not included: sign-in, family profiles, dojo leaderboard, ElevenLabs voice (the kit assumed the Kai Launch app).
- Test sessions save to `prototype_test_sessions` with look `JAB2`.
