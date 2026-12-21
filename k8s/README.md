# Kubernetes

Vercel hosts the demo. These files are the portable option: the same app on any cluster.

## Run on a local cluster (Docker Desktop must be running)

The pipeline ran these steps with success until 22/12/2026; they were removed because they were slow. Test by hand after changing these files. On one Windows laptop `kind create cluster` failed to start its control plane; that was not solved.

```powershell
docker build -t laughing-epicurus:local .
```
```powershell
kind create cluster --config k8s/kind-cluster.yaml
```
```powershell
kind load docker-image laughing-epicurus:local --name epicurus
```
```powershell
kubectl apply -f k8s/namespace.yaml
```

Create the database password once (it stays in the cluster, never in these files):

```powershell
$p = [guid]::NewGuid().ToString("N"); kubectl -n epicurus create secret generic epicurus-database --from-literal=password=$p --from-literal=url="postgres://epicurus:$p@postgres:5432/epicurus"
```
```powershell
kubectl apply -k k8s
```
```powershell
kubectl -n epicurus rollout status deployment/epicurus
```
```powershell
kubectl -n epicurus port-forward service/epicurus 8080:80
```

Then open http://localhost:8080.

## The assistant key

Never write it in these files. Create the secret by hand, then restart:

```powershell
kubectl -n epicurus create secret generic epicurus-secrets --from-literal=FANAR_API_KEY=<your-key>
```
```powershell
kubectl -n epicurus rollout restart deployment/epicurus
```

## Files

| File | Role |
|---|---|
| `kind-cluster.yaml` | Local cluster: one control node, one worker |
| `deployment.yaml` | Two copies, health probes, limits, non-root, read-only disk |
| `postgres.yaml` | The database, with its own disk |
| `service.yaml`, `ingress.yaml` | Network access |
| `hpa.yaml` | More copies under load |
| `configmap.yaml` | Settings that are not secret |

`ingress.yaml` and `hpa.yaml` need an ingress controller and metrics-server.
