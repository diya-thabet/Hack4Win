# Kubernetes

Vercel hosts the demo. These files are the portable option: the same app on any cluster.

## Run on a local cluster (Docker Desktop must be running)

Done with success on the team's Windows laptop on 22/12/2026. The pipeline only checks that the files are valid, so do this by hand after changing them. The first start is slow: allow five minutes.

```powershell
docker build -t medtwin-ai:local .
```
```powershell
kind create cluster --config k8s/kind-cluster.yaml
```
```powershell
docker save --platform linux/amd64 medtwin-ai:local postgres:17-alpine -o images.tar; kind load image-archive images.tar --name epicurus; Remove-Item images.tar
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
| `pdb.yaml` | One copy stays up during maintenance |
| `configmap.yaml` | Settings that are not secret |

`ingress.yaml` and `hpa.yaml` need an ingress controller and metrics-server.
