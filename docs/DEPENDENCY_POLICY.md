# Dependency and workflow policy

The instruments have no runtime dependencies. Node and Chromium are verification tools, not shipped library requirements. Preserve independent leaf imports and avoid adding a package merely to repeat native SVG, DOM, or mathematics.

Review Dependabot changes with exact candidates and original release compatibility in mind. Require pinned actions and minimal permissions. Check CodeQL, redacted history scan and tracked-tree malware jobs separately from native alert dashboards. If a finding remains, name the impact and remediation, not just workflow color. Rotate leaked credentials without reusing them, keep tokens out of logs, and leave immutable released artifacts alone. See [Security](../SECURITY.md) and [Release](../RELEASE.md).
