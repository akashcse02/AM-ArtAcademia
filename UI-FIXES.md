# AM ArtAcademia UI Fixes — V6.1

## What changed

### 1. Header / navigation
- Removed the duplicate Home item from the desktop primary navigation; the AM logo remains the Home link.
- Kept the six main modules visible in the primary navigation.
- Moved Home, AI Art Assistant, Collaboration and Cloud Sync into an accessible **More / আরও** menu.
- Added compact desktop spacing and a dedicated mobile/tablet navigation layout so the brand, navigation and account controls no longer overlap.
- Added Bangla labels for the More menu items.

### 2. Coloring Book custom pigments
- The plus button now opens the browser's native colour picker.
- Selecting a colour adds it to the custom pigment row and selects it for painting.
- Up to 12 custom pigments are saved in localStorage and restored on the next visit.
- Custom pigments can be selected again like the built-in swatches.

### 3. Coloring Book loading performance
- The 500-template manifest is now served as a separate minified static JSON file instead of being embedded in the Coloring Book JavaScript bundle.
- The selected SVG is fetched immediately and cached for later selections.
- The gallery initially renders 24 templates and provides a Load More control, avoiding 500 thumbnail cards mounting at once.
- Thumbnail images use lazy loading and async decoding.
- Manifest and SVG assets receive a one-day browser cache with stale-while-revalidate.
- Removed six unused font weight imports to reduce font requests.

## Verification
Run from the repository root:

```bash
npm run test:ui-fixes
npm run test:structural
npm run typecheck
npm run build
```

The structural UI checks verify navigation, custom pigments, pagination, the external manifest, SVG caching and the 500-template count. A full Next.js browser/runtime test still requires installing dependencies and running the app locally.
