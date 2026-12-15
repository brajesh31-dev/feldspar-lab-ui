# Releases

Verify only main, clean issue and pull-request queue, exact-source Pages, browser/audit, CodeQL and secret/malware jobs. Use the guarded release workflow with the full verified SHA, then verify downloadable archives, authenticated GitHub Packages install and exact CDN bytes for the tagged version. Do not overwrite earlier versions or publish to public npm.


## Maintenance evidence without republishing

The existing v1.0.0 GitHub Release includes four tarballs and a source ZIP, each covered by SHA256SUMS. A maintenance deploy uses a new exact main SHA but leaves those tagged bytes unchanged. Keep scoped GitHub Packages and tag-backed CDN credentials and checks independent. Verify source, all applicable workflows, native security alerts and live Pages; don't rewrite a stable release tag to make it match an update. Public npm is owner-managed, and a maintenance deploy does not authorize a new release.
