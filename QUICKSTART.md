# Quickstart: a fictional field lab

Open the [gallery](https://brajesh31-dev.github.io/feldspar-lab-ui/) or run `python3 -m http.server 8000` from a checkout. No equipment or real site data is involved.

1. **Strata Section:** edit a boundary using its labeled numeric input. The two adjoining layers change thickness, not the total 100 m interval. Split a layer, merge it below, then undo and compare the resulting boundaries. In the pointer rail, a captured drag previews; release commits. Cancel restores the last committed section. The same operations are available without dragging.
2. **Catalogue:** select an illustrated specimen, then filter by a word that hides it. The filter changes list visibility, not the selected specimen's identity. Clear the filter to recover the pressed item.
3. **Mass Ledger:** use a tare of 10.00 g, wet gross of 60.00 g, and dry gross of 50.00 g. Net wet is 50.00 g, net dry 40.00 g, and recovery 80.0%. Enter dry gross higher than wet gross; output becomes invalid rather than guessing a percentage.
4. **Host example:** use the [field log](examples/field-log/index.html). Its status updates only for committed section edits, selections, or mass edits and can be cleared without changing an instrument. No data is sent or persisted.

Read [Measurement conventions](docs/MEASUREMENT.md) for more boundaries and [Integration](docs/INTEGRATION.md) for embedding.
