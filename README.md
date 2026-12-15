# Feldspar Lab UI

![An original etched cross-section, three specimen cards, and a tare ledger arranged on a graphite field plate](docs/visuals/field-plate.svg)

**Three browser-native instruments for working through fictional geology data.** Edit a constrained stratigraphic section, filter a specimen catalogue without losing its selected identity, and calculate tare-corrected recovery. The etched plates are original SVG; native labels, values and events remain useful without the drawings.

[![Live field lab](https://img.shields.io/badge/GitHub%20Pages-field%20lab-37515e)](https://brajesh31-dev.github.io/feldspar-lab-ui/) [![GitHub release](https://img.shields.io/github/v/release/brajesh31-dev/feldspar-lab-ui)](https://github.com/brajesh31-dev/feldspar-lab-ui/releases) [![MIT](https://img.shields.io/badge/license-MIT-ba9d62)](LICENSE)

[Live gallery](https://brajesh31-dev.github.io/feldspar-lab-ui/) · [Release downloads](https://github.com/brajesh31-dev/feldspar-lab-ui/releases)

## Contents

- [🪨 Instrument rack](#instrument-rack)
- [⚡ Run a local demo](#run-a-local-demo)
- [Integrate Strata Section](#integrate-strata-section)
- [Use Sample Catalogue](#use-sample-catalogue)
- [Use Mass Ledger](#use-mass-ledger)
- [📦 Install and verify](#install-and-verify)
- [Community and licensing](#community-and-licensing)

## Instrument rack

| Instrument | Useful workflow | Entry |
| --- | --- | --- |
| Strata Section | Change adjacent layer depths, split/merge, and compare draft versus committed section | [Standalone editor](strata-section/index.html) |
| Sample Catalogue | Filter by text and material while retaining the original selected specimen ID | [Standalone catalogue](sample-catalogue/index.html) |
| Mass Ledger | Subtract a common tare and reject invalid weight ordering before displaying recovery | [Standalone ledger](mass-ledger/index.html) |

Try the [quickstart](QUICKSTART.md) and the [interactive field log](examples/field-log/index.html), which displays the latest committed section, selected specimen, or mass result. A pointer draft is intentionally not an accepted field record.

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

## Use Sample Catalogue

Import `./sample-catalogue/sample-catalogue.js` and mount `<feldspar-sample-catalogue></feldspar-sample-catalogue>`. Assign up to 24 records using `samples = [{id,label,material,note}]`. Material IDs are `quartz`, `feldspar`, `mica`, and `calcite`. IDs are unique, notes optional, and getters return copies. The text query searches ID, label and note; the material selector narrows results independently. Read `results` for the filtered records. Use `selectedId` and `selected` for persistent identity, even when a filter temporarily hides the selected record.

User filtering emits composed, bubbling `feldspar-filter` with `{query,material,visible}` (visible IDs). Picking a result emits `feldspar-sample` with the selected record as detail. Property writes are silent. [Standalone demo](./sample-catalogue/).

## Use Mass Ledger

Import `./mass-ledger/mass-ledger.js` and mount `<feldspar-mass-ledger></feldspar-mass-ledger>`. Set `readings = {tare,wetGross,dryGross}` in grams. The same tare is subtracted from both gross measurements; `result` reports `{status,netWet,netDry,loss,recovery}` for valid inputs, with recovery as a percent rounded to one decimal. The component does not calculate when wet net is zero, dry gross is below tare, or dry gross exceeds wet gross. Such inputs give a status and text explanation, not a misleading percentage. User edits emit bubbling, composed `feldspar-mass` with `{readings,result}`; property writes are silent. [Standalone demo](./mass-ledger/).

## Install and verify

Configure `@brajesh31-dev` for `https://npm.pkg.github.com` and authenticate before installing `@brajesh31-dev/feldspar-lab-ui@1.0.0`. Individual packages use the same prefix with `-strata-section`, `-sample-catalogue`, or `-mass-ledger`. A versioned browser archive does not require a bundler.

```sh
npm test
npm run test:packages
CHROME_PATH=/path/to/chromium npm run test:browser
```

The [verification guide](docs/VERIFICATION.md) separates exact browser checks, security alerts and distribution evidence. Samples are illustrative, not actual core or site data. The distribution tests install local tarballs offline; hosted verification is a separate step. See the [release procedure](RELEASE.md).

[Architecture](./docs/ARCHITECTURE.md) · [Accessibility](./docs/ACCESSIBILITY.md) · [Artwork notice](./NOTICE.md) · [MIT license](./LICENSE)

## Community and licensing

Read the [documentation index](docs/README.md), [measurement conventions](docs/MEASUREMENT.md), [Support](SUPPORT.md), [Contributing](CONTRIBUTING.md), and the [Code of Conduct](CODE_OF_CONDUCT.md). Use [Security](SECURITY.md) for vulnerabilities. The original visuals are illustrative; see [Privacy](PRIVACY.md), [Limitations](DISCLAIMER.md), [Authors](AUTHORS.md) and [NOTICE](NOTICE.md) for the scope and terms.
