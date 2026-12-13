# Raw AI Session Exports (`prompts/`)

Per the Incubyte AI Usage Policy, this directory preserves the unmodified, native `.jsonl` transcripts exported by **Antigravity (Gemini)** across every session used during this assessment (never summarized or converted):

| File | Scope | Dates (IST) |
| :--- | :--- | :--- |
| `session-1-main-antigravity.jsonl` | Main interactive engineering, TDD, UI & Vercel deployment session (`c6fe8c6f...`) | Dec 10 – Dec 13, 2026 |
| `session-2-subagent-browser.jsonl` | Initial Chrome DevTools frontend check subagent (`94e8c747...`) | Dec 11, 2026 |
| `session-3-subagent-browser-e2e.jsonl` | Full Chrome DevTools E2E verification & screenshot subagent (`2ccef484...`) | Dec 12, 2026 |
| `session-4-subagent-browser-prod.jsonl` | Live production URL Chrome connection subagent (`9f442a39...`) | Dec 13, 2026 |
| `session-5-image-concert.jsonl` | StagePass concert visual generation subagent (`a53c492d...`) | Dec 13, 2026 |
| `session-6-image-tech.jsonl` | StagePass tech keynote visual generation subagent (`833de22c...`) | Dec 13, 2026 |
| `session-7-image-comedy.jsonl` | StagePass comedy club visual generation subagent (`047034cf...`) | Dec 13, 2026 |
| `session-8-image-motorsport.jsonl` | StagePass F1 simulator visual generation subagent (`2c1501a5...`) | Dec 13, 2026 |
| `session-9-image-vinyl.jsonl` | StagePass vinyl acoustic lounge visual generation subagent (`c6dcab56...`) | Dec 13, 2026 |
| `session-10-image-workshop.jsonl` | StagePass workshop visual generation subagent (`a94c3792...`) | Dec 13, 2026 |
| `session-11-image-theatre.jsonl` | StagePass theatre stage visual generation subagent (`51d9b245...`) | Dec 13, 2026 |
| `session-12-image-stadium.jsonl` | StagePass floodlit athletics stadium visual generation subagent (`84243f11...`) | Dec 13, 2026 |
| `session-13-image-fusion.jsonl` | StagePass indie fusion concert visual generation subagent (`3f4c6d68...`) | Dec 13, 2026 |
| `session-14-image-jaipur.jsonl` | StagePass Jaipur heritage courtyard visual generation subagent (`6c0b80c9...`) | Dec 13, 2026 |
| `session-15-image-hyderabad.jsonl` | StagePass Hyderabad convention atrium visual generation subagent (`f630d368...`) | Dec 13, 2026 |
| `session-16-image-kolkata.jsonl` | StagePass Kolkata dev summit visual generation subagent (`58419752...`) | Dec 13, 2026 |
| `session-17-screenshot-refresh.jsonl` | Live StagePass screenshot capture subagent (`df6c804f...`) | Dec 13, 2026 |

**Permitted Redactions Only (per policy):**
- Secrets / encrypted tokens / connection strings (`[REDACTED_JWT_SECRET]`, `[REDACTED_TOKEN]`, `postgresql://[REDACTED_DB_URL]`)
- Personal email addresses (`[REDACTED_PERSONAL_EMAIL]`)
- Local workstation paths (`/home/[REDACTED_USER]`)

Note: Any historical `JWT_SECRET` redacted above was also rotated in Vercel project settings.
