<!-- LOVABLE:BEGIN -->

> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.

<!-- LOVABLE:END -->

## Prototype architecture

- Keep inquiry, role, customer-access, master-rate and audit state in the shared DemoProvider; this frontend-only demonstration must not require production services.
- Keep costing formulas and mock reference records in the browser-safe costing model, separate from views, so all screens calculate from the same inputs.
- Use TanStack file routes for each content screen and reuse the inquiry workflow across costing views to preserve connected navigation and state.
- Generate demo Excel and PDF exports on demand in the browser; approved customer templates and FX rules are not yet defined.
- Tech pack analysis is the one real integration: the browser posts files (multipart field `files`) to `${VITE_TECHPACK_API_URL ?? http://127.0.0.1:8000}/api/v1/tech-packs/analyze` via techpack-api.ts; the backend holds the Claude key. Product attribute fields follow the client's Development Tech Pack Analysis Checklist only; all other modules stay on demo data.
- Keep full product identification and blank manual additions in the shared inquiry analysis record; the Products editor uses checklist fields and isolated individual saves so corrections survive tab navigation without inventing missing extraction values.
- New costing initially requires only customer and style, then tech pack upload and analysis supplies missing details, and a sequential FSB-<year>-NNNN number is generated in the browser (demo numbering until the real FSB rule is defined).
- On the Products tab the page scrolls normally; both product cards use a tall fixed workspace with independent internal scrolling, and the Previous/Next row always sits below the cards.
- Inquiry workflows stack editable pack configuration above Product Data without a source-document preview or step navigation; legacy costing workspaces retain their full workflow so other modules remain intact.
- Use npm with package-lock.json for local development and dependency reproducibility; the hosted editor may manage its own runner.
- The app opens signed out on the sign-in screen at /; a successful sign in lands on the inquiry list, and any workspace route visited while signed out shows the same sign-in screen.

- Display Inquiry.status as the single workflow status; keep the legacy commercial status stored but hidden so existing review transitions remain intact.
- Keep upload guidance in the shared TechPackInfo popover so touch and keyboard users can access it without cluttering the form.
