---
paths:
  - "tests/**"
---

# Writing tests
- Use node:test and node:assert/strict. No test libraries.
- One behavior per test, named for what it checks: "score is 0 when no card is right".
- A bug fix starts with a test that fails before the fix and passes after it.
