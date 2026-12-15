# Measurement and record conventions

Feldspar Lab is a UI demonstrator with fictional values by default. This page defines the model and numeric checks, not an approved geological classification or a laboratory process.

| Model | Invariant | Worked example |
| --- | --- | --- |
| Strata Section | Two to six contiguous records, stable IDs, material from the allowed set, lower boundaries increasing by at least 5 m, last at 100 m | At bottoms 23, 51, 78, 100, changing the second boundary to 63 changes adjacent thicknesses to 40 and 15 m; first and last boundaries stay fixed |
| Catalogue | Up to 24 records with distinct string IDs, allowed materials, and optional note; filtered views do not change identities | Selecting K-03 then searching for cloud can hide that record while its ID remains selected |
| Mass Ledger | Readings normalized to integer hundredths of a gram; same tare removed from wet and dry gross | Tare 10.00, wet gross 60.00, dry gross 50.00 produces wet net 50.00, dry net 40.00, loss 10.00, recovery 80.0% |

## Strata edge cases

Lower boundaries are measured relative to the illustrated section's origin, not actual elevations or geospatial coordinates. Values are clamped between neighboring layer bounds. Split creates two parts without moving unrelated boundaries and Merge below keeps the selected category; Undo returns the latest user edit, within the bounded history. A supplied invalid array is rejected atomically. A draft may be useful on screen, but cancellation must not overwrite the last stored section in a host.

## Mass edge cases

`netWet = wetGross − tare` and `netDry = dryGross − tare`. The percentage divides the dry net by wet net before rounding to one decimal. A zero/nonpositive wet net, dry gross below tare, or dry exceeding wet prevents a valid percentage. A status message is a meaningful result and should not be silently converted to 0%. Use named fields and an independent source when conducting real measurements.
