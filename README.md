# ELORS

A standalone Next.js App Router site for the ELORS product vision. The homepage, product pages, editorial pages, access form and contact form are implemented in this project. Product actions use labelled sample data.

## Run locally

Use Node.js 22.13 or newer and npm. Development and production builds were exercised with Node 24.

```sh
npm ci
npm run dev -- -H 127.0.0.1 -p 3040
```

Open [the homepage](http://127.0.0.1:3040) or [the Home assembly](http://127.0.0.1:3040/products/home#assembly). No environment variables, font services or credentials are needed for the local preview. The intro runs once per browser profile on a direct visit to the homepage. To preview it again, remove the `elors.welcome` entry from local storage and reload the root URL.

## Verify and build

```sh
npm run typecheck
npm run build
npm test
npm run start -- -H 127.0.0.1 -p 3041
```

The tests start an isolated production server on port 3042 and use installed Google Chrome in headless mode. Alternatively, run `npx playwright install chromium` and set `PW_CHANNEL=chromium`. Set `BASE_URL` to test an existing local preview server instead. The form tests assume the webhook is unset. Avoid running them against a live contact or signup service.

The suite covers route status and headings, search, dropdowns, keyboard navigation, form validation, local preview deletion, product demos, native scroll in both directions, rotation, zoom, component inspection, touch interaction, reduced motion, illustrated fallback, viewport overflow and automated axe checks. Use `npm run format` to format code.

## Project map

| Location | Purpose |
| --- | --- |
| `src/app` | Routes, metadata, global layout and the request API |
| `src/components/ui.tsx` | Brand marks, buttons, labels, tooltips, image and loading utilities |
| `src/components/Motion.tsx` | Entrance choreography and desktop scroll sequences |
| `src/components/assembly` | Lazy WebGL scene, component geometry, materials, controls and stage data |
| `src/data` | Product copy, editorial chapters, navigation, search and form validation |
| `src/styles` | Design tokens, layout, glass and metal controls, page sections and responsive rules |
| `public/brand` | Platinum, white and black ribbon E plus a custom vector wordmark |
| `public/art` | Local WebP artwork, Home product still and WebGL fallback stages |
| `docs/artwork.md` | Artwork generation method and original prompts |

The directory drives search and both navigation menus. Four product URLs live under `/products`. Solutions, research editorials and company pages use the section and slug entries in `src/data/chapters.ts`. There are dedicated routes for `/get-started`, `/company/contact` and `/privacy`.

### Motion and 3D

The page uses native scrolling. GSAP and ScrollTrigger handle staged entrances and the desktop product reveal. A sticky section maps scroll position directly to the six assembly stages, with an independent WebGL render loop that draws only when the view changes. The scene code loads near the viewport. Geometry, screen and lighting textures are procedural. No GLB download is required.

- Scroll forward or back, use the numbered stage buttons, or use the previous and next controls.
- Drag to rotate. Use the zoom and reset controls. With the model focused, use arrow keys, +, − and Home. Enter opens component information.
- Click or tap a visible component, or open Components for the full list. Escape dismisses the dialog.
- Devices with short viewports and visitors requesting reduced motion get direct stage controls. WebGL failure switches to illustrated stages rendered from the same model. The stage descriptions and parts list remain available.
- To regenerate the product still and fallback frames after geometry changes, run the local development server at port 3040, then run `npm run render:home`. The script uses Playwright and Sharp. Override `BASE_URL` if needed. It overwrites only the six Home WebP files.

The model uses the proposed 150 × 110 × 68 mm envelope and a nominal 3.5-inch landscape display. Internal parts, fit, mounting points, port placement, ventilation and surface finishes are illustrative. Verify the actual display, PCB, audio components, amplifier, electrical compatibility and fasteners before CAD or printing. The target retail ceiling is ₹3,000. No sale price or launch date is confirmed.

## Forms and integration boundary

With no endpoint set, both forms clearly announce local preview mode. The local action replaces one record in this browser under `elors.preview.access` or `elors.preview.contact`. The confirmation offers deletion, and `/privacy` can clear both. Use sample data when previewing. Local previews never enter a mailing list and are never transmitted by the forms.

To receive real requests, configure an HTTPS receiver under your control and set the following server environment variables. Use `.env.local` during development and your hosting provider’s secret settings for a deployment.

| Variable | Value |
| --- | --- |
| `ELORS_REQUEST_WEBHOOK` | HTTPS URL accepting a JSON POST. Setting it enables remote delivery on both forms. |
| `ELORS_REQUEST_TOKEN` | Optional secret sent to that URL as a bearer token. Keep it server-side. |

The receiver gets a payload like this for an early access request.

```json
{
  "kind": "access",
  "email": "reader@example.com",
  "product": "home",
  "message": "",
  "consent": true,
  "createdAt": "2026-01-01T00:00:00.000Z"
}
```

Product values are `all`, `one`, `studio`, `wallet` and `home`. Contact requests use `kind: "contact"`, an empty product and a message of 10–2,000 characters. The server validates the fields, limits the request size and waits up to eight seconds. The receiver should return 2xx only after accepting the request. Non-2xx responses, redirects, connection errors and timeouts show an error and leave the form intact. Retries after a timeout can repeat a request, so implement deduplication on the receiver. An accepted form does not send a confirmation email by itself.

## Deploy

1. Use a Node-capable host with Next.js support. Run `npm ci` and `npm run build` in the project root. A static-only export omits the API and runtime delivery settings.
2. Set the server environment variables for the intended environment. Without a receiver the deployed site will remain in local preview mode.
3. Start the Node service with `npm run start` and the host's `PORT` variable, or use the platform's Next.js runtime. Route the public HTTPS domain to it.
4. Verify the live domain, redirects, contact and early access flows with a controlled test address. Confirm receipt in the configured backend and check the failure path. Test the 3D scene and fallback on target phones and browsers.

## Before public launch

- Connect the real signup/contact service and its storage, consent, confirmation, unsubscribe and deletion flows. Configure abuse controls and rate limits for the public endpoint. Update privacy disclosures for the selected operators and retention periods.
- Confirm brand approval, domain, published copy, product details, engineering constraints and any hiring or research content.
- Replace the procedural concept with verified hardware data when available. The site does not operate payments, bookings, messaging, live AI or connected devices.
- Run real-device performance and assistive-technology reviews. The included checks use Chromium and simulated device sizes. A development warning about Three.js Clock comes from React Three Fiber’s internal clock.
