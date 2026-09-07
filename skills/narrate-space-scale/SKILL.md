---
name: narrate-space-scale
description: "Build an intuitive altitude story from a city to orbit and demonstrate each scale transition in the Scroll to Space miniapp."
---

# Narrate Space Scale

Use this skill for questions about how terrestrial heights, atmosphere, and orbital distances relate. Do not use it for mission planning or real-time spacecraft tracking.

## Workflow

1. Identify the starting city or ground reference and the distances the user is comparing.
2. Express scale through a small number of meaningful landmarks; keep measurement claims separate from metaphor.
3. Map the explanation to the journey available in `apps/scroll-to-space`, noting when a requested city or object is not present.
4. Run `node scripts/showcase.mjs --json`, start the package, open its mobile URL, and follow every step.
5. Use the real scroll progression and completion card as the demonstration. Report the strongest scale transition and any unsupported detail.

Do not substitute a diagram or README for the live journey.
