# psp-onboarding
PSP crew onboarding sites — portable, owned copies

## FounderOS

**[Hub 12 · AI Sean’s Brain](founderos/ai-sean/)** is a decision review desk. Its Pages route is [`/psp-onboarding/founderos/ai-sean/`](https://ss21380.github.io/psp-onboarding/founderos/ai-sean/) once this revision is deployed. This is a separate route from the crew walkthroughs.

### Try it locally

From the repository root, run `python3 -m http.server 8000 --bind 127.0.0.1` and open [Hub 12](http://127.0.0.1:8000/founderos/ai-sean/). No build step or external libraries are needed.

- The initial queue uses fictional examples. **New decision** finds potentially relevant calls by keyword, excluding examples, forecasts and superseded decisions. Copy the brief to your private chat for a prediction, or record an explicit choice directly.
- **Load records** accepts a local CSV with all properties from the existing Notion decision database. The original forecast stays available in History. **How close?** counts only forecasts with both an answer and an explicit Match, Partial or Miss.
- Imported rows and edits live in the tab's memory. Copy a record back to the authorized workspace before refreshing. There is no automatic writeback or model endpoint on the static page.
- Keep private exports, owner bookmarks, access tokens and real examples out of this repository. The optional owner bookmark opens a Notion page under Notion’s own access controls. It does not connect the site to the database.
