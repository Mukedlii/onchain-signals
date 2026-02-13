# ONCHAIN SIGNALS generator

Generates 3333 poster-style NFTs as SVG + PNG along with metadata JSON.

## Quick start

```bash
npm i
npm run generate
```

Outputs:
- `out/svg/*.svg`
- `out/png/*.png`
- `out/metadata/*.json`
- `out/_all.json` (array)

## Notes
- Art is fully local (no API calls).
- Uses `sharp` for SVG→PNG.
