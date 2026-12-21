# Kubernetes

**Status:** Done · **Owner:** Claude

## Context
The portable deployment. Vercel stays the real hosting.

## User stories
- As a hospital IT team, I could run it on our own servers.

## Specification
- 2 copies, health probes, resource limits, non-root, read-only disk, restricted namespace.
- PostgreSQL with its own disk; visitors are sent to a copy only when the database answers.
- Service, ingress, autoscaler, local `kind` cluster config. Steps in `k8s/README.md`.

## Acceptance criteria
| Given | When | Then | Verified by |
|---|---|---|---|
| the files | `kubectl kustomize k8s` runs | they render | CI "Docker image" job |
| a `kind` cluster | they are applied | 2 copies start and the smoke test passes | CI "Docker image and Kubernetes" job |

## Files
- `k8s/`

## Risks and limits
- Ingress and autoscaler need add-ons and are not exercised. `kind` failed to start on the team laptop (Windows), so the cluster test runs in CI.

## Line in the demo
"Ready for a hospital's own cluster."
