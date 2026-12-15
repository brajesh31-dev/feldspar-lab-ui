# Architecture

The component stores a contiguous section from 0 through 100 m. Each record holds a stable ID, material and lower depth. A moved boundary changes the thickness of its two neighboring layers but does not move other boundaries. Native numeric and material inputs represent the same state as the decorative vector section.

```mermaid
flowchart LR
  API[Validated layer property] --> Model[Committed layer records]
  Native[Native controls] --> Model
  Rail[Captured pointer] --> Draft[Constrained boundary draft]
  Draft --> Shape[Hatch layers and latch]
  Draft -->|release| Model
  Draft -->|cancel| Shape
  Model --> Outputs[Readout, native fields, section drawing]
  Model --> History[Bounded operation snapshots for Undo]
```

Drawing is SVG with original patterns; the control does not depend on the drawing for accessibility. Pointer capture is on a narrow HTML rail so swiping the rest of the diagram can scroll the page.

Sample Catalogue maintains source records, filter text/material and selected ID separately. A selector continues to describe the selected item when filtered out, and native result buttons express pressed state. Filtered output never mutates records.

Mass Ledger converts each reading to integer hundredths of a gram before subtracting tare. Invalid weight ordering returns a specific status, removes computed outputs, and dims the decorative rack. Valid input renders net masses, loss and recovery using one shared result snapshot; vessel fill positions illustrate scale rather than measurement.


## Host integration and independent delivery

A single leaf exposes its own tag. The umbrella simply loads all three. A host that records a boundary should listen to the accepted section event, not a draft that may be canceled. Catalogue filter payloads are visible IDs and not replacement source data. A valid ledger result is a snapshot; if status is invalid, there is no measurement to record. The [field log](../examples/field-log/index.html) shows those boundaries without backend or persistence.

The Pages build stamps an exact main SHA and includes independently served routes. The source ZIP and four package archives remain versioned separately. Container files for developer tooling, owner credentials and private records must never enter the staged browser output. Follow [Verification](VERIFICATION.md) and [Release](../RELEASE.md).
