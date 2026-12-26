# Static path example

Merge matching rules into the existing static asset headers configuration. Replace release-42 with the actual immutable release folder. Apply long lifetimes only to paths that will never be overwritten.

```text
/assets/release-42/manifest.json
  Cache-Control: public, max-age=60, must-revalidate

/assets/release-42/desktop/*
  Cache-Control: public, max-age=31536000, immutable

/assets/release-42/mobile/*
  Cache-Control: public, max-age=31536000, immutable
```

Check the served responses. For dynamically generated Worker responses set headers in the response handler. Cross-origin assets need an appropriate access policy. For experimental range packs, verify a small range returns 206 with a matching Content-Range before switching traffic.
