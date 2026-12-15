# Integrate Feldspar Lab

Load one leaf module from an HTTP origin, or use a bundled package import. The umbrella registers all three; import `@brajesh31-dev/feldspar-lab-ui/strata-section` when only the section is needed. Leaf packages use the same owner scope with the component slug appended. Client-side registration must happen before property assignment; server rendering should leave import and hydration to the browser.

```html
<script type="module" src="./strata-section/strata-section.js"></script>
<feldspar-strata-section></feldspar-strata-section>
```

## Pinned distribution

Configure `@brajesh31-dev:registry=https://npm.pkg.github.com` and an approved credential for the consuming project, never checked into the repo. Install a pinned release such as `npm install @brajesh31-dev/feldspar-lab-ui@1.0.0`. For offline use, download the original tarball or source ZIP from the [v1.0.0 release](https://github.com/brajesh31-dev/feldspar-lab-ui/releases/tag/v1.0.0) and independently compare `SHA256SUMS`. The browser ZIP/source route, scope registry and live Pages do not share the same version marker or authentication.

## Track the correct event

Attach to `feldspar-section` for accepted values rather than saving on `feldspar-preview`. Similarly, `feldspar-sample` is a choice; `feldspar-filter` only changes visibility. Read `detail.result.status` first on `feldspar-mass`. Use text nodes to display specimen notes and values; don't treat sample labels as markup. The [field log](../examples/field-log/index.html) deliberately keeps records in memory and can clear the host status without modifying components. See [API](API.md) and [Privacy](../PRIVACY.md).
