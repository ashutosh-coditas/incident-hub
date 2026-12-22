# Permissions matrix (single source for `identity` domain/permissions)

Account roles: admin, member, viewer. Per-incident roles: commander, comms, responder, observer.

| Action | viewer | member | commander (that incident) | admin |
|---|---|---|---|---|
| View incidents / timeline / stakeholder page | yes | yes | yes | yes |
| Declare incident | no | yes | yes | yes |
| Post update / note | no | yes (participants) | yes | yes |
| Join as responder / observer | no | yes | yes | yes |
| Change severity / status, resolve | no | no | yes | yes |
| Hand over commander, add/remove participants | no | no | yes | yes |
| Create action items | no | participants | yes | yes |
| Update own action item | no | yes | yes | yes |
| Edit postmortem | no | participants | yes | yes |
| Close incident | no | no | yes | yes |
| Reopen Resolved | no | no | yes | yes |
| Reopen Closed | no | no | no | yes |
| Manage users and services | no | no | no | yes |

Rule: every check is enforced server-side; the UI only hides controls. Confirm exact edge cases in S1.
