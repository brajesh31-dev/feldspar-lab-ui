# Sample Catalogue

Search and filter a fictional mineral specimen collection without losing selection.

## Try it

Open the [standalone demo](https://brajesh31-dev.github.io/feldspar-lab-ui/sample-catalogue/). Select a specimen, then type a note or label that hides it. Its stable ID is still selected; the result list is a filtered view and does not modify source records.

## Embed and consume

~~~html
<script type="module" src="./sample-catalogue.js"></script>
<feldspar-sample-catalogue></feldspar-sample-catalogue>
~~~

Serve that module over HTTP or install `@brajesh31-dev/feldspar-lab-ui-sample-catalogue@1.0.0` from the authenticated GitHub Packages scope. The umbrella also exposes `/sample-catalogue` as a subpath. See [Integration](https://github.com/brajesh31-dev/feldspar-lab-ui/blob/main/docs/INTEGRATION.md) for scoped and offline options.

The samples setter accepts at most 24 records with unique IDs. feldspar-filter reports the visible IDs; feldspar-sample is a distinct selection event. See the [API](https://github.com/brajesh31-dev/feldspar-lab-ui/blob/main/docs/API.md) and [measurement rules](https://github.com/brajesh31-dev/feldspar-lab-ui/blob/main/docs/MEASUREMENT.md). This is an illustrative data tool, not a real site or laboratory result. [MIT](LICENSE).
