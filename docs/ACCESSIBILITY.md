# Accessibility

| Tool | Native input | Results independent of artwork |
| --- | --- | --- |
| Strata Section | Material select, boundary field, Split, Merge and Undo | Every interval and thickness is visible text; commits announce stage changes |
| Sample Catalogue | Search, material select, result buttons | Result count, pressed state, and preserved selected ID/name |
| Mass Ledger | Three labeled numeric fields | Explicit validation errors and numeric mass and dry-recovery output |

All vector illustrations are hidden from assistive technology. The section editor has a no-drag path; the sample catalogue retains selection when filtering hides a result. Focus stays on native controls or moves to a newly split layer's material field. Reduced motion removes decorative transitions without changing state. Chromium keyboard and emulated touchscreen were used for verification; physical devices, other engines and platform-specific screen-reader speech are unverified.


## Manual checks in a host

Verify native labels and focus at narrow widths and high zoom. With a screen reader, confirm the numeric depth and material remain readable before any animation. Try split, merge and undo and confirm focus returns to a useful control. Check that an off-filter selection is described, and that the ledger states invalid input without requiring its graphic. Reduced motion must preserve both accepted values and cancellation. The Chromium suite cannot certify all browser, device and AT combinations; see [Compatibility](../COMPATIBILITY.md).
