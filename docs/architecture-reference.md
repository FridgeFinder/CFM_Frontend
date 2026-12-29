# Architecture Reference

- [Architecture decisions](./architecture-decisions.md)
- [Caching strategies](./caching-strategies.md)
- [REST API Contract](../src/model/data/fridge/REST.yaml)

## Development environments

- Production (deployed from main branch): https://fridgefinder.app/
- Staging (deployed from dev branch): https://dev.fridgefinder.app/

## UI Design

### Fridge report flags

Each activity report has a **Report** menu with `harmful` and `inaccurate`
reasons. Anyone, including signed-out visitors, can submit a flag. The Firebase
Web SDK writes a new document to the `FlaggedFridgeReports` Firestore collection
using Firebase's write transport; no separate application POST endpoint is needed.
Documents contain `fridgeId`, `reportTimestamp` (the original report's timestamp),
`reason`, a `report` snapshot, a moderation `status` (initially `none`), and a
server-generated `createdAt`. The snapshot
contains the report's fridge ID, timestamp, condition, food level, and any
available epoch timestamp, photo URL, and notes. It does not include the
activity author's `userId`. The top-level fridge ID and timestamp continue to
identify the report for moderation.
Older flags without a stored status are displayed as `None`.

The UI disables submission only while a request is pending. Success and failure
feedback appears in a bottom-center snackbar, matching notification preferences.
Success auto-dismisses after 3 seconds; errors after 6 seconds. Users can submit
multiple flags for a report, and flags do not automatically hide or modify the
original report.

Admins can review the live, newest-first queue at `/admin/flagged-reports`. The
admin route displays the captured report details and is guarded by the app's
admin custom claim; Firestore rules also restrict reads, updates, and deletion
to admins. Admins can set a flag's status to `none`, `not_inappropriate`, or
`not_harmful`. They can delete the original report through
`DELETE /v1/fridges/{fridgeId}/reports/{epochTimestamp}`; this keeps the
Firestore flag, sets its status to `deleted`, and adds a server-timestamped
`reportDeletedAt` marker. Admins can also delete an individual flag without
affecting the original activity report. If the API deletion succeeds but
updating Firestore fails, the admin UI reports that partial failure and retains
the deleted state for the current page session. The report timestamp is
displayed in UTC. Older flags created before report
snapshots were added remain visible with a notice that their report details
were not captured; without an epoch timestamp, their API delete action is
disabled. Since report snapshots are supplied with public flags, the delete
confirmation warns admins to verify the report before proceeding.

Deploy [the Firestore rules](../firestore.rules) to the intended Firebase project
before enabling this feature. The prototype rules validate the exact fields,
reason, nested report snapshot, size limits, matching report identifiers, and
server timestamp; only admins can read or delete flags, while status updates
are restricted to the enum and the deleted status can only be set together
with the one-time deletion timestamp. Review and verify the rules before broad
rollout. Public writes should have usage monitoring and may need App Check or a
rate-limited backend if abuse becomes a concern.

### Images

- [Aspect Ratio Guide](https://www.cronyxdigital.com/blog/the-ultimate-website-image-guide)

#### aspect ratio (width:height)

hero image
: aspect ratio is 16:9, preferred size 1366x768

paragraph image
: aspect ratio for mobile is 3:2, preferred size 414x276

fridge photo
: aspect ratio is 1:1.15, exact size 300x345

##### screen size ranges (width x height)

- Mobile: 360 x 640 to 414 x 896 pixels
- Tablet: 601 x 962 to 1280 x 800 pixels
- Desktop: 1280 x 720 to 1920 x 1080 pixels

### MUI breakpoints (width)

- xs, extra-small: 0px
- sm, small: 600px
- md, medium: 900px
- lg, large: 1200px
- xl, extra-large: 1536px

## Tools

### HTML Color

- [Color Hex to RGBA converter](https://bl.ocks.org/njvack/02ad8efcb0d552b0230d)

### Image Editor

- [XnView](https://www.xnview.com/en/)

**XnView:**

1. type in the width of 410
2. then select the aspect ratio of 3:2
3. the height should read 276
4. move the target around and crop

### REST API

- [API Editor](https://editor-next.swagger.io/)

### URL Encode

- [Encode SVG as URL](https://yoksel.github.io/url-encoder/)
- [URL encoder/decoder](https://meyerweb.com/eric/tools/dencoder/)

### Web Analytics

- [Google Analytics Debugger](https://chrome.google.com/webstore/detail/google-analytics-debugger/jnkmfdileelhofjcijamephohjechhna)

## Frontend Libraries

- Application Framework: [Next.js](https://nextjs.org/docs/)
  - [Next.js tutorial](https://nextjs.org/learn)
  - [Next.js repository](https://github.com/vercel/next.js/)

- Type Checking: [prop-types](https://github.com/facebook/prop-types)
  - [prop-types tutorial](https://blog.logrocket.com/validating-react-component-props-with-prop-types-ef14b29963fc/)

- UI Components: [MUI](https://mui.com/material-ui/)

- UI Dialogs: [Formik](https://formik.org/docs/overview)
  - [Formik tutorial](https://formik.org/docs/tutorial)

- UI Dialog Validation: [Yup](https://github.com/jquense/yup)

- Geographical Maps:
  - Browse basemap: [Protomaps](https://protomaps.com/) PMTiles rendered with [MapLibre GL JS](https://maplibre.org/), with selectable styles on `/browse`. FridgeFinder 2.0 is the default; other options include Apple Inspired, Friendly, Pop Gallery, and Día de Muertos-inspired Papel Picado. Apple Inspired (`appleInspiredLayers.ts`) restyles roads, labels, and land cover by zoom, uses Roboto glyphs from the same source, and loads its own shields and place badges from `public/map-sprites`; run `node scripts/build-apple-inspired-sprite.mjs` to regenerate them. FridgeFinder 2.0 reuses the Apple Inspired layers with colors sampled from the live map at each zoom level (`fridgeFinder2Palette.ts`) and its own recolored sprite from the same script. Set `NEXT_PUBLIC_PROTOMAPS_URL` to override the default Cloudflare R2 archive during local testing.
  - Browse interactions, fridge markers, and the admin location picker: [Leaflet](https://leafletjs.com/), [React Leaflet](https://react-leaflet.js.org/)
  - [Leaflet quick start tutorial](https://leafletjs.com/examples/quick-start/)
  - [Leaflet mobile tutorial](https://leafletjs.com/examples/mobile/)
  - [Leaflet custom markers tutorial](https://leafletjs.com/examples/)

- REST API: [OpenAPI 3.0](https://swagger.io/docs/specification/about/)
  - [API Primer](https://restfulapi.net/)
  - [API Design Best Practices](https://docs.microsoft.com/en-us/azure/architecture/best-practices/api-design)

- REST Mock Server: [json-server](https://github.com/typicode/json-server)

- Testing: [Jest](https://jestjs.io/docs/api), [React Testing Library](https://testing-library.com/docs/)

- State Management: [zustand](https://zustand.docs.pmnd.rs/getting-started/introduction)

- Fuzzy Search: [fuze.js](https://www.fusejs.io/)

## Design philosophy

- [Atomic Design](https://atomicdesign.bradfrost.com/table-of-contents/)
