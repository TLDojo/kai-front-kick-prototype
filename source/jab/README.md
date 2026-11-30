# Jab-a-Mole (test version)

A separate game page. It does not change the front kick source or pages.

- `jab.src.html`: the one file to edit for this game. It copies Look A's layout, font, sounds and tracker setup.
- `build.py`: builds `jab-a-mole/index.html` at the top of the repository: `python3 source/jab/build.py`.
- Test: open `jab-a-mole/index.html` with `#test` added to the address and tap "Builder's test: sample movement".
  The test figure plays two games: the first ends when it is too slow for a ninja, the second when it hits Grandma.
- Live: https://tldojo.github.io/kai-front-kick-prototype/jab-a-mole/
- Sessions go to the same Supabase table as the front kick (`prototype_test_sessions`) with `look = 'JAB'`.
