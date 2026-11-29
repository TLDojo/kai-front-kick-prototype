# Kai front kick prototype: source

This folder is what the two live pages are built from.

- `prototype/kai.src.html`: the one file to edit. Look A and Look B both come from it.
- `prototype/build.py`: builds Look A.
- `looks/look-b/make.py`: builds Look B from the same source plus the visual kit in `brand-kit/`.
- `assets/`, `brand-kit/`: pictures, logos, fonts.
- `build-all.sh`: rebuilds both pages and copies them to `index.html` and `look-b/index.html` at the top of the repository.

## To change the prototype
1. Edit `source/prototype/kai.src.html`.
2. Run `bash source/build-all.sh`.
3. Test: open `index.html` in a browser and add `#test` to the address. A test figure runs a whole session with no camera.
4. Commit, then push to BOTH branches: `git push origin main` and `git push origin main:gh-pages`. The live pages are served from `gh-pages`.

The plan and the owner's documents are not in this repository. They are in the owner's Google Drive.
