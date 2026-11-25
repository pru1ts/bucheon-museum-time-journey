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

- All museum facts live in src/data/museum.ts (no backend); UI must not state facts absent there.
- KO/EN via LangProvider in src/lib/i18n.tsx; every string uses t()/tt() so the toggle covers all screens.

- Shared ExperienceProvider controls kiosk and narration state, while validated URL search stores screen step and destination so handoff QR resumes the same screen.
- Keep NarrationPlayer audio and timer lifecycles local to mounted players so leaving a screen immediately stops playback; audio availability and cue arrays belong to museum data.
- Recorded narration uses the media playback clock and shared bilingual cue boundaries; subtitle language is independent of UI language so changing captions never restarts the recording.
- GameSlot is the attraction integration boundary and completes via onComplete; do not put game logic in the ride route.
- Shared visual styling is controlled by semantic tokens and the final theme section in src/styles.css so presentation updates do not alter route or experience logic.
- BuildingPreview lazily loads its client-mounted R3F wireframe, with an image fallback; annotations use approximate data anchors and a DOM projection layer, avoiding nested React roots inside the canvas.
- MuseumStory renders inside the existing guide step; bilingual content and ordered media stay in museum.ts, and each opt-in chapter uses one mounted video with the original narration embedded, so picture and voice share a clock and chapter changes stop prior playback.
- Education uses reusable frontend views and dedicated exhibit/object routes; verified content, media, optional relationships and coordinates remain in museum.ts so missing facts are never inferred by the UI.
- Education favorites use a versioned storage adapter and hydration-time browser reads, with synchronized updates and graceful storage failures, to support login-free persistence without a backend.
- Education plan hotspots use pixel anchors from the official source image with a scrollable touch-sized overlay, so numbered links preserve supplied spatial placement on small screens.
- Education introduction audio stays local to a mounted player with native playback controls and cleanup on leaving, so it does not continue over exhibit browsing.

- Education exhibit descriptions are bilingual entries keyed by exhibit ID in museum.ts and rendered as separate paragraphs; this preserves supplied paragraph structure without mixing content into views.
