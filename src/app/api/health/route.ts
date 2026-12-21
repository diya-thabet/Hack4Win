// Used by Docker and Kubernetes to know the app is alive.
export function GET() {
  return Response.json({ status: "ok" });
}
