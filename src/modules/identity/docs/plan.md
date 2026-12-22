# identity - Plan
Status: stub | Slice: S1 | Estimate: fill at slice start

Build order: password hashing + session -> guard + permissions (unit tested) -> login UI -> app shell -> admin users -> seed users.
Risks: cookie/CSRF handling in Next.js; keep the guard simple and central.
Done when: IDN Must requirements covered by tasks and test cases; AGENTS.md definition of done met.
