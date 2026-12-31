# Shared player rollout — review only

- Source: current main at f26692e75ae89745296d7f77b22574c81df02ff6.
- Nine walkthroughs share one responsive inline player. The known YouTube registry expands coverage from 9 to 21 of 582 original video-card occurrences (9 unique originals).
- 561 video cards remain without a verified replacement. Existing original playback is preserved as a temporary fallback. Native video/audio can be added to the registry only after the direct HTTPS streams are verified and appropriate sharing is approved.
- No original media, chapter content, galleries, intake docs or character palettes were removed. This branch also restores a responsive legacy iframe on Lake and standardizes its sizing on the others.
- QA gate: open Lake, any story, a mapped gallery clip, unmapped clip and a voice note; verify elapsed playback, seek, fullscreen, close, navigation, original file links, mobile Safari + desktop Chrome. Then validate every member and every mapped original. Do not call buffering a pass.
- Muse: maintain registry, deduplicate upload work by original ID; don't upload private content without explicit permission, and don't overwrite this branch or main during review.
