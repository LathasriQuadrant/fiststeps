# First Steps prototype

## Combined analysis screen and npm

- [x] Set up npm with a portable lockfile and local commands; retain Bun lockfile for Lovable's hosted runner
- [x] Stack pack configuration above garment details without a document preview; preserve other modules
- [x] Verify pack and garment editing and save/readback, desktop section order and mobile width; 24 tests pass through npm

## Two-step flow and brand theme

- [x] Show only Pack Configuration and Product Identification in new costing and inquiry flows; preserve other costing modules
- [x] Apply the official black-and-orange brand theme using shared design tokens
- [x] Verify editing, saving, navigation and desktop/mobile layouts

- [x] Shared demo roles, customers, inquiry state and audit trail
- [x] Dashboard, searchable inquiries and inquiry creation/upload
- [x] Simulated analysis, editable products, block matching and BOM
- [x] Dynamic fabric, CMT, trims and complete costing
- [x] Variants, cross-customer comparison, submission and checker review
- [x] Reports, Excel/PDF export and configurable administration
- [x] End-to-end checks, responsive checks and rule tests

## Tech Pack and Products update

- [x] Keep editable pack configuration and document preview in Tech Pack
- [x] Move complete editable identification details and images to Products; allow blank manual products
- [x] Save individual products and all products; retain saved changes between tabs
- [x] Verify extraction, editing, manual entry and continuation (sample API response; live local service unavailable)
- [x] Products tab: Previous/Next row sits below the cards at every window height; only the product card scrolls
- [x] Products tab: taller product cards — compacted the heading, note, tabs and action spacing above/below the cards
- [x] Products tab: restore whole-page scrolling, enlarge both cards and retain independent card scrolling

## Sign-in entry point

- [x] Make / the sign-in screen; the app starts signed out and signing in opens the inquiry list
- [x] Verify sign in, sign out and a signed-out direct visit to a workspace page

## UI and workflow simplification

- [x] Simplify new costing to Customer Name and Style, preserve generated IDs and analysis
- [x] Hide notifications and post-login role switching; simplify headers and unify visible status
- [x] Rename Product Data, compact saves and add upload information popover
- [x] Verify creation, analysis with a mocked service, save/readback and desktop/mobile layouts; 27 tests pass
