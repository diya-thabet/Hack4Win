// The whole demo from this computer: database, built app, and the address a
// phone on the same Wi-Fi can open.
import { spawn, spawnSync } from "node:child_process";
import { createSocket } from "node:dgram";

const PORT = process.env.PORT ?? "3001";
const next = (...args) => [process.execPath, ["node_modules/next/dist/bin/next", ...args]];

/** This computer's address on the network it really uses. Sends nothing. */
function address() {
  return new Promise((resolve) => {
    const socket = createSocket("udp4");
    const finish = (value) => {
      socket.close();
      resolve(value);
    };
    socket.once("error", () => finish("localhost"));
    socket.connect(9, "192.0.2.1", () => finish(socket.address().address));
  });
}

const env = { ...process.env };
if (!env.LOCAL_DB && spawnSync(process.execPath, ["scripts/db.mjs"], { stdio: "inherit" }).status !== 0) {
  console.warn("Docker is off: using the database built into the app.");
  env.LOCAL_DB = ".data/pg-demo"; // its own folder: `pnpm dev` may have the other one open
}

if (spawnSync(...next("build"), { stdio: "inherit", env }).status !== 0) process.exit(1);

const url = `http://${await address()}:${PORT}`;
console.log(`\nOpen this address on the laptop AND the phone (same Wi-Fi):\n\n   ${url}\n\nStop with Ctrl+C.\n`);
spawn(...next("start", "-p", PORT), { stdio: "inherit", env }).on("exit", (code) => process.exit(code ?? 0));
