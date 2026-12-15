# Mass Ledger

Calculate tare-corrected net weights and percent recovery.

## Try it

Open the [standalone demo](https://brajesh31-dev.github.io/feldspar-lab-ui/mass-ledger/). Set tare 10.00 g, wet gross 60.00 g, dry gross 50.00 g. The result is 50 g wet net, 40 g dry net, 10 g loss and 80.0% recovery. Invalid gross ordering or a nonpositive wet net yields status text, not a false number.

## Embed and consume

~~~html
<script type="module" src="./mass-ledger.js"></script>
<feldspar-mass-ledger></feldspar-mass-ledger>
~~~

Serve that module over HTTP or install `@brajesh31-dev/feldspar-lab-ui-mass-ledger@1.0.0` from the authenticated GitHub Packages scope. The umbrella also exposes `/mass-ledger` as a subpath. See [Integration](https://github.com/brajesh31-dev/feldspar-lab-ui/blob/main/docs/INTEGRATION.md) for scoped and offline options.

Read result.status before using derived values. Native changes emit feldspar-mass with the readings and result. Programmatic writes are silent. See the [API](https://github.com/brajesh31-dev/feldspar-lab-ui/blob/main/docs/API.md) and [measurement rules](https://github.com/brajesh31-dev/feldspar-lab-ui/blob/main/docs/MEASUREMENT.md). This is an illustrative data tool, not a real site or laboratory result. [MIT](LICENSE).
