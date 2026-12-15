# Feldspar Lab UI

A compact field laboratory of browser-native instruments with original mineral and etched-plate illustrations. Strata Section is implemented; future concepts are marked in the gallery.

## Run a local demo

```sh
python3 -m http.server 8000
```

The gallery and [isolated Strata Section route](./strata-section/) use the same module. No build step, runtime dependencies, or outside artwork is needed.

## Integrate Strata Section

```html
<script type="module" src="./strata-section/strata-section.js"></script>
<feldspar-strata-section></feldspar-strata-section>
```

Assign a validated array to `layers`: two to six records with unique string `id`, `kind`, and an integer `bottom` (meters). Every layer starts at the previous bottom (or zero), is at least 5 m thick, and the final bottom is fixed at 100 m. Valid kinds are `sandstone`, `shale`, `volcanic`, `limestone`, and `gravel`. Invalid arrays are rejected atomically; reads return copies. `setBoundary(index, depth)` clamps a boundary to its neighbors, and `setMaterial(id, kind)` changes its category. Programmatic writes are silent.

Change each layer's material or boundary with native inputs. Split adds an equal subdivision without shifting neighboring boundaries; Merge below keeps the selected category and extends it through the following layer. Undo reverses the latest user edit, up to fifty edits. `undo()` is also available as a silent API.

Capture a rail latch to preview the nearest boundary, release to commit, or cancel to restore the original. Composed, bubbling events contain `{layers,depth}`: `feldspar-preview` is a draft, `feldspar-cancel` restores the previous state, and `feldspar-section` is a committed user edit. The diagram is decorative; the same changes can be made without dragging. Reduced motion suppresses latch and commit effects while preserving exact depths.

## Verify

```sh
npm test
npm run test:packages
CHROME_PATH=/path/to/chromium npm run test:browser
```

Samples are illustrative, not actual core or site data. The distribution tests install local tarballs offline; no public package or Pages deployment has been released.

[Architecture](./docs/ARCHITECTURE.md) · [Artwork notice](./NOTICE.md) · [MIT license](./LICENSE)
