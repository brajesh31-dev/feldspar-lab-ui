# Compatibility

Use a modern browser with native custom elements, Shadow DOM, SVG and ES module loading over HTTP. The library requires no runtime packages. Chromium is exercised at desktop and a 390px simulated touch viewport; the runner uses Node 24. Use client-side module registration for SSR.

| Surface | Covered |
| --- | --- |
| Desktop | Numeric and select inputs, layer operations, captured mouse draft/commit, text result |
| Mobile emulation | Real touch dispatch, cancel/commit and no overflow at 390px |
| Reduced motion | Same output and commit without decorative effects |
| Other engines/readers | Verify actual supported versions and assistive technology; not certified by Chromium smoke tests |

Keep keyboard controls and text readouts even when theming a drawing. See [Accessibility](docs/ACCESSIBILITY.md).
