# Strata Section

Edit lower depths and material categories for two to six contiguous layers in a fictional 100 m section.

## Try it

Open the [standalone demo](https://brajesh31-dev.github.io/feldspar-lab-ui/strata-section/). Move a boundary using the labeled input or captured rail. A pointer move previews a constrained depth; release commits, cancel restores. Split creates a new subdivision, Merge below keeps the selected material, and Undo reverses a user edit.

## Embed and consume

~~~html
<script type="module" src="./strata-section.js"></script>
<feldspar-strata-section></feldspar-strata-section>
~~~

Serve that module over HTTP or install `@brajesh31-dev/feldspar-lab-ui-strata-section@1.0.0` from the authenticated GitHub Packages scope. The umbrella also exposes `/strata-section` as a subpath. See [Integration](https://github.com/brajesh31-dev/feldspar-lab-ui/blob/main/docs/INTEGRATION.md) for scoped and offline options.

The layers getter returns snapshots. Assign a valid array, or use setBoundary, setMaterial, and undo. The outward events are feldspar-preview, feldspar-cancel, and feldspar-section. A host should store only an accepted commit. See the [API](https://github.com/brajesh31-dev/feldspar-lab-ui/blob/main/docs/API.md) and [measurement rules](https://github.com/brajesh31-dev/feldspar-lab-ui/blob/main/docs/MEASUREMENT.md). This is an illustrative data tool, not a real site or laboratory result. [MIT](LICENSE).
