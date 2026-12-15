# Feldspar Lab API

Import definitions in a browser client; each leaf registers only its documented tag. The umbrella exposes three named subpaths. Wait for `customElements.whenDefined` before class property writes during hydration.

| Element | Reads and writes | Custom events |
| --- | --- | --- |
| `feldspar-strata-section` | `layers` snapshots; `setBoundary(index,depth)`, `setMaterial(id,kind)`, `undo()` | `feldspar-preview`, `feldspar-cancel`, `feldspar-section` all provide `{layers,depth}` |
| `feldspar-sample-catalogue` | `samples`, query/material filter state, `results`, `selectedId`, `selected` | `feldspar-filter` with `{query,material,visible}`; `feldspar-sample` with selected record |
| `feldspar-mass-ledger` | `readings={tare,wetGross,dryGross}`, `result`; masses in grams | `feldspar-mass` with `{readings,result}` |

Events bubble and compose. Setters are silent and getter snapshots can be inspected without mutating the internal model. Treat a pointer preview as a draft. On cancel restore the original readout and don't save anything; only the committed section is suitable as a host-side field-log item. For catalogue filters, use stable specimen IDs instead of current list order. For mass, read `status` before using derived outputs.

The current models are detailed in [Measurement conventions](MEASUREMENT.md); use the [field log example](../examples/field-log/index.html) for safe text display with no storage or network.
