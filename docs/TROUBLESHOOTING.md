# Troubleshooting

| Symptom | Check |
| --- | --- |
| Component tag has no UI | Serve JavaScript over HTTP, verify imported leaf name and module MIME |
| Section rejects the edited array | Check number of layers, stable unique IDs, allowed materials, 5 m minimum and fixed final 100 m |
| Section looks different during a drag | That's a preview. Release commits and cancel restores; listen to the correct event |
| Selection vanishes from list while filtering | Check selectedId; an existing selected specimen can be outside the current filter |
| Ledger shows no percentage | Check tare, wet net and dry-versus-wet order; look at visible explanatory status |
| App sees no custom event after setting a value | Property hydration is silent; native interaction emits |
| Works in source but not Pages | Confirm the relative URL and staged output; read `version.json` |
| GitHub package lookup fails | Verify scoped registry and authorization; use a checksum-verified archive when offline |

Report the precise fixture and event or state that differs using [Support](../SUPPORT.md). Don't send actual core information, site coordinates, or confidential mass readings.
