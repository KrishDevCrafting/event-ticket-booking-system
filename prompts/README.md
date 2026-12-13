# Raw AI Session Exports (`prompts/`)

Per the Incubyte AI Usage Policy, this directory preserves the unmodified, native `.jsonl` transcripts exported by **Antigravity (Gemini)** across every session used during this assessment (never summarized or converted):

| File | Scope | Dates (IST) |
| :--- | :--- | :--- |
| `session-1-main-antigravity.jsonl` | Main interactive engineering, TDD, UI & Vercel deployment session (`c6fe8c6f...`) | Dec 10 – Dec 13, 2026 |
| `session-2-subagent-browser.jsonl` | Initial Chrome DevTools frontend check subagent (`94e8c747...`) | Dec 11, 2026 |
| `session-3-subagent-browser-e2e.jsonl` | Full Chrome DevTools E2E verification & screenshot subagent (`2ccef484...`) | Dec 12, 2026 |
| `session-4-subagent-browser-prod.jsonl` | Live production URL Chrome connection subagent (`9f442a39...`) | Dec 13, 2026 |

**Permitted Redactions Only (per policy):**
- Secrets / encrypted tokens / connection strings (`[REDACTED_JWT_SECRET]`, `[REDACTED_TOKEN]`, `postgresql://[REDACTED_DB_URL]`)
- Personal email addresses (`[REDACTED_PERSONAL_EMAIL]`)
- Local workstation paths (`/home/[REDACTED_USER]`)

Note: Any historical `JWT_SECRET` redacted above was also rotated in Vercel project settings.
