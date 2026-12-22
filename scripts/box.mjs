// Plays the alarm box on this computer, to compare with the real one.
//   node scripts/box.mjs https://medtwin-ia.vercel.app MY-BOX-CODE
// Press Enter for the button, Ctrl+C to stop.
const [base = "http://localhost:3000", code = ""] = process.argv.slice(2);
if (!code) {
  console.error("Usage: node scripts/box.mjs <address> <code of the box>");
  process.exit(1);
}
const headers = { "X-Device-Key": code };
let alert = "";
let shown = "";

async function ask(path, init = {}) {
  try {
    const response = await fetch(`${base}/api/device${path}`, { ...init, headers, signal: AbortSignal.timeout(8000) });
    const screen = await response.json();
    if (!response.ok) throw new Error(`${response.status} ${screen.error}`);
    alert = screen.alert;
    const text = [screen.line1, screen.line2, screen.line3, screen.line4].map((line) => `|${line.padEnd(16)}|`).join("\n");
    if (text !== shown) console.log(`\n${screen.ring ? "RED LIGHT + BUZZER" : "silent"} (${screen.state})\n${text}`);
    shown = text;
  } catch (error) {
    console.log("No connection:", error.message);
  }
}

process.stdin.on("data", () => alert && ask("/ack", { method: "POST", body: JSON.stringify({ alert }) }));
for (;;) {
  await ask("");
  await new Promise((resolve) => setTimeout(resolve, 2000));
}
