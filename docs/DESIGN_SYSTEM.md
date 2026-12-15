# Etched field-lab design system

![Feldspar Lab field plate](visuals/field-plate.svg)

Feldspar uses original etched plate artwork, mineral colors, and depth hatching to make a scientific-looking UI approachable. The plot and native input are separate views of the same state: color and patterns help orientation, but labels and numbers are authoritative. The plate above is a documentation illustration, not an exact screenshot or real sample.

| Instrument | Fixed reference | Dynamic foreground | Meaning without the visual |
| --- | --- | --- | --- |
| Strata | Scale and total modeled depth | Hatching, narrow latch, affected neighbor thicknesses | Labeled boundary inputs and material selects |
| Catalogue | Stable specimen IDs | Visible result rows and pressed selection | Selected result and text of outside-filter state |
| Ledger | Reading labels and tare | Vessel fill and dimming on invalid inputs | Valid mass numbers or specific explanation |

When editing motion, preserve the established rail capture/draft/commit order. Swiping outside the capture rail should still let the page scroll. Reducing motion changes flourishes only; it should not move a boundary, change identity or suppress a numeric validation message. See [Asset pipeline](ASSET_PIPELINE.md) and [Accessibility](ACCESSIBILITY.md).
