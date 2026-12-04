# Hotel Amil UI/UX Design Audit

**Date:** 2 December 2026  
**Audit type:** Visual design, interaction, responsive behaviour, content consistency, and accessibility spot checks  
**Test method:** Playwright against the local Vite app at `http://127.0.0.1:5173/`; viewport sizes 1440×900, 876×700, and 390×844.

## Executive summary

The site is visually polished, but currently reads more like a generic “AI luxury hotel” concept than a grounded hotel booking experience. That impression comes from a repeated forest-green/ivory/gold palette, tracked uppercase eyebrow labels, italic serif emphasis, floating badges, overlapping cards, ornamental glow, and elaborate 3D language applied to nearly every section. These are style signals, not proof that AI generated the site.

More importantly, several guest-facing claims and room details contradict one another, and the main booking flow is an inquiry rather than an availability or reservation system. A tablet-width header clips its Reserve Stay button; mobile hides the 3D floor-plan interface; and accessibility gaps make dialogs and tabs harder to use with a keyboard.

**Overall assessment:** Strong visual effort, but content credibility, conversion clarity, and responsive/accessibility behaviour need attention before launch.

## Highest-priority findings

### P1 — “Confirm Availability” does not check or reserve availability

- The reservation form submits directly to a modal; it makes no availability request and calculates no stay total.
- The modal says “Complete Your Reservation,” but submission only displays “Request Prepared.” The guest must then choose a `mailto:` or `tel:` link; nothing has yet been sent or booked.
- Playwright confirmed the flow reaches “Request Prepared” without any reservation action.
- Checkout can equal check-in: Playwright submitted 2 December 2026 for both dates and the form accepted it. The booking-modal date fields also have no minimum or ordering constraints.

**Recommendation:** Either connect a real availability/booking service, or accurately label the flow as a reservation inquiry from the first CTA through the completion screen. Enforce checkout after check-in in both forms and state clearly when the request has—and has not—been sent.

### P1 — Room sizes and bed information conflict across the page and tour

- The tour hard-codes **36.55 m²** for every room without a real model, while the room cards show 240, 300, or 540 sq.ft. Those values convert to about 22.3, 27.9, and 50.2 m² respectively.
- The Executive Single is listed as a **Queen Bed**, but one of its tour hotspots is labelled **King Bed**.
- The non-model tour also presents one shared architectural plan and dimensions for different room categories.

Playwright opened the Executive Single tour and verified the displayed size and bed labels. These inconsistencies undermine confidence in the room listing and make the 3D preview appear fabricated or incorrectly assigned.

**Recommendation:** Establish one approved room-specification source and use it in cards, gallery/tour headers, floor plans, and hotspots. Do not show measurements or bed labels that are not verified for that room.

### P1 — Tablet header clips the primary reservation action

At 876px viewport width, the desktop navigation remains active. Playwright measured the Reserve Stay button extending to x=932px, beyond the viewport edge at x=876px. Horizontal overflow is hidden, so the button is visibly cut off rather than scrollable.

**Recommendation:** Move the header to its compact/mobile layout at a wider breakpoint, or reduce/reflow navigation before the actions collide. Verify the complete header at intermediate widths, not only desktop and phone sizes.

### P1 — Guest-facing service claims conflict with the site’s own details

- The hero claims **“24/7 Front Desk & Dining,”** while the menu lists defined breakfast, lunch, and dinner hours and the bar as evening service.
- The hero says **“15 min To Srivilliputhur & Falls,”** but the destination list gives Srivilliputhur Andal Temple as 15 minutes and Ayyanar Falls as 20 minutes.

These are internal contradictions visible without external fact-checking.

**Recommendation:** Have the property approve every operational claim, then use precise, separately qualified timings and travel estimates. Remove unsupported “24/7” or combined-distance shorthand.

## Other material findings

### P2 — Mobile 3D tour removes the floor-plan option

At 390×844, the 3D viewer’s floor-plan HUD is `display: none`; because the HUD is still considered open, its alternative “Floor Plan” reopen button is not rendered. The visitor therefore has no floor-plan navigation on mobile. Camera buttons measure 36×36px, below the commonly recommended 44×44px touch target, and the 3D header consumes about 203px of the 844px viewport.

**Recommendation:** Provide a mobile-accessible floor-plan drawer/toggle, preserve access to every viewer mode, enlarge touch targets, and simplify the mobile metadata header.

### P2 — Gallery thumbnails imply a specific action but all open the same room view

The three suite-card thumbnails each look like individual photo controls, but every one opens the same room tour/gallery instead of opening the selected image. The nearby “Property Photos” label further suggests a browsable photo gallery.

**Recommendation:** Make each thumbnail open that image in a gallery/lightbox, or render them as non-interactive previews and provide one clearly labelled gallery action.

### P2 — The 3D/photography presentation needs provenance and room-specific media

The built-in viewer is a stylized CGI scene presented alongside “Real Room Photography,” “authentic property photographs,” and “Photorealistic” language. The displayed suite/gallery data reuses the same small set of room images across multiple room categories. This does not establish that the imagery is AI-generated, but it does make it difficult for guests to tell whether a view is an actual room, a concept render, or a generic illustration.

**Recommendation:** Label conceptual renders plainly, use verified room-specific photographs and models where available, and do not imply that a generic preview is a faithful representation of the booked room.

### P2 — The booking flow, guest site, and operator tools are mixed together

The footer’s “Experience & Studio” group exposes “Replay SVG Brand Intro” and “Manage 3D Room CMS” alongside guest-facing contact details. The CMS presents model upload, hotspot editing, reset, and preview controls as part of the public guest experience. Its room data is stored in browser `localStorage`; uploaded files use temporary object URLs, so this is not a shared/published content-management workflow and uploaded URLs will not survive a reload.

**Recommendation:** Remove operator tools from the guest-facing site and provide them in a separate, authenticated operator workflow. If the CMS is only a prototype, label it as such and avoid presenting it as production content management.

### P2 — The repeated luxury design recipe is the strongest “AI/template” tell

Observed design signals:

- The same gold, dark-green, and ivory treatment repeats across navigation, cards, buttons, tabs, labels, and section transitions.
- Nearly every section uses a short uppercase eyebrow; headings repeatedly switch to an italic serif phrase.
- Multiple sections reuse overlapping sheets/cards, pill controls, gold outlines, small badges, and decorative metrics.
- The 3D feature receives unusually technical, elaborate language (“Architectural 3D Experience,” “3D Cutaway Plan,” “CMS”) for a hotel discovery and booking site.
- The animated brand intro, radial glow, and “Replay SVG Brand Intro” call attention to the implementation rather than guest value.

These patterns are common in AI-generated luxury landing pages, but they are not reliable evidence of authorship. The issue is the cumulative sameness and lack of property-specific restraint.

**Recommendation:** Keep the brand palette and editorial typography if they are intentional, but reduce ornamental layers and repeated badges. Let the hotel’s real photography, verified local character, service details, and booking action establish the visual hierarchy.

### P2 — Dialog and tab keyboard behaviour is incomplete

Playwright found that:

- Escape does not close either the booking modal or the CMS modal.
- Opening the booking modal leaves keyboard focus on the Reserve Stay button behind the dialog.
- Dining tabs have no associated `tabpanel`; pressing ArrowRight does not move selection to the next tab.
- The page has no `<main>` landmark.
- The mobile menu control’s visible icon is only 21×21px.

**Recommendation:** Move focus into each dialog, contain focus while it is open, restore focus on close, support Escape consistently, implement the tab keyboard pattern and linked tabpanel, add a main landmark, and enlarge the mobile menu hit area.

### P2 — Intro animation and reveal motion have no reduced-motion alternative

The brand intro appears on every page load and delays the site behind a 3.5-second animation unless the visitor selects “Enter Hotel Amil.” The page also uses scroll-reveal and logo animations. No `prefers-reduced-motion` handling was found.

**Recommendation:** Make the intro optional or dismiss it permanently after first use, avoid blocking access to booking, and disable/reduce non-essential animation when the visitor requests reduced motion.

### P3 — Destination cards do not help guests take the next step

The five “Around Rajapalayam” entries show static descriptions, distances, and times, but provide no per-destination map, directions, or further-information action.

**Recommendation:** Add useful, verified map/directions links (or clearly present the cards as informational only).

## Coverage inventory

The source and rendered page contain these guest-facing areas and controls:

| Area | Options inventoried | Playwright coverage |
|---|---|---|
| Header and hero | Five section links; mobile menu; 3D Room; Reserve Stay; Explore Suite in 3D; View All Suites; hero image 3D action | Mobile menu opened, navigated to Dining, and closed; responsive header geometry measured |
| Direct reservation | Check-in, checkout, four room choices, four guest choices, Confirm Availability | Valid inquiry path tested; same-day checkout accepted |
| Reservation/event dialog | Name, phone, room display, dates, email, call; event inquiry | Reservation prepared and email/call links inspected; event inquiry room inspected; Escape/focus checked |
| Hospitality cards | Five cards and their section links | Rendered in full-page scroll |
| Suites | Four room cards; 3D/gallery actions; photo thumbnails; reserve actions; amenity lists | Executive Single 3D viewer and Family Suite photo fallback opened; room-spec mismatch checked |
| 3D viewer | Room presets/floor plan, hotspots, zoom, reset, fullscreen, room reservation | Viewer opened on desktop and mobile; mobile floor-plan state inspected |
| Dining | Four menu tabs, item lists, service hours, room-dining phone link | All four tabs clicked; ArrowRight and missing tabpanel checked |
| Events and pool | Event inquiry; pool claims and service details | Event inquiry tested; copy reviewed |
| Explore | Five static destination cards | All five entries reviewed |
| Footer/operator area | Map, phone/email links, launch tour, replay intro, CMS | CMS opened; controls reviewed; Escape behaviour checked |
| Media | 23 page images | Scrolled through the page to trigger lazy loading; zero broken images observed |

## Audit limits

This was a browser-based UI/UX audit, not a verification of hotel claims against the property, a security assessment, or a complete automated WCAG conformance evaluation. No external booking provider or production backend was available in the local app.

## Relevant implementation files

- [App.tsx](./src/App.tsx)
- [index.css](./src/styles/index.css)
- [hotelData.ts](./src/data/hotelData.ts)
- [BookingModal.tsx](./src/components/BookingModal.tsx)
- [RoomVirtualTour.tsx](./src/components/virtual-tour/RoomVirtualTour.tsx)
- [AdminTourManager.tsx](./src/components/AdminTourManager.tsx)
