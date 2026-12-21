# Kubernetes

**Status:** Done · **Owner:** Claude

## Context
The portable deployment. Vercel stays the real hosting.

## User stories
- As a hospital IT team, I could run it on our own servers.

## Specification
- 2 copies, health probes, resource limits, non-root, read-only disk, restricted namespace.
- Service, ingress, autoscaler, local `kind` cluster config. Steps in `k8s/README.md`.

## Acceptance criteria
| Given | When | Then | Verified by |
|---|---|---|---|
| the files | `kubectl kustomize k8s` runs | they render | CI "Docker image" job |
| a local cluster | they are applied | the app answers | Manual: kind run |

## Files
- `k8s/`

## Risks and limits
- Ingress and autoscaler need add-ons; not exercised locally.

## Line in the demo
"Ready for a hospital's own cluster."
