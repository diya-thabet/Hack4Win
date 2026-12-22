# Kubernetes

**Status:** Done · **Owner:** Claude

## Context
The portable deployment. Vercel stays the real hosting.

## User stories
- As a hospital IT team, I could run it on our own servers.

## Specification
- 2 copies, health probes, resource limits, non-root, read-only disk, restricted namespace.
- PostgreSQL with its own disk; visitors are sent to a copy only when the database answers.
- An update never lowers the number of copies: the new one must answer first. A leaving copy finishes with its visitors. Maintenance always keeps one copy.
- Service, ingress, autoscaler, local `kind` cluster config. Steps in `k8s/README.md`.

## Acceptance criteria
| Given | When | Then | Verified by |
|---|---|---|---|
| the files | `kubectl kustomize k8s` runs | they render | Pipeline, each push |
| a `kind` cluster | they are applied | 2 copies start and the smoke test passes | On the laptop, 22/12/2026 |
| 2 copies running | one is deleted while pages are opened | no page fails, a new copy starts alone | On the laptop, 22/12/2026: 353 pages, 0 failures |

## Files
- `k8s/`

## Risks and limits
- Ingress and autoscaler need add-ons and are not exercised.
- The first try of the deletion test failed 106 pages out of 379: the laptop's disk was too slow, the cluster's own manager kept restarting, and nobody replaced the copy. `kind-cluster.yaml` now avoids this. A hospital's cluster has several managers.
- One database copy only: if it stops, the app stops. The pipeline does not start a cluster: test by hand after changing these files.

## Line in the demo
"Ready for a hospital's own cluster."
