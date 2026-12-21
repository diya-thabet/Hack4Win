// The assistant must stay safe and must never break the demo.
import assert from "node:assert/strict";
import { test } from "node:test";
import { generate, type Source } from "../src/lib/ai";

async function ask(prompt: string) {
  let source: Source | undefined;
  let text = "";
  for await (const part of generate(prompt, (s) => (source = s))) text += part;
  return { source, text };
}

function setup(reply: () => Response) {
  const calls: string[] = [];
  process.env.DEMO_MODE = "false";
  process.env.FANAR_API_KEY = "fake";
  globalThis.fetch = async (_url, init) => {
    calls.push(String(init?.body));
    return reply();
  };
  return calls;
}

test("demo mode never calls the AI", async () => {
  const calls = setup(() => new Response("{}"));
  process.env.DEMO_MODE = "true";
  assert.equal((await ask("température")).source, "saved");
  assert.equal(calls.length, 0);
});

test("the instructions give Tunisia's emergency number and forbid diagnosis", async () => {
  const calls = setup(() => Response.json({ choices: [{ message: { content: "Bonjour" } }] }));
  assert.equal((await ask("Bonjour")).source, "live");
  assert.match(calls[0], /SAMU au 190/);
  assert.match(calls[0], /tu ne poses pas de diagnostic/);
});

test("if the AI fails, a saved answer is shown", async () => {
  setup(() => new Response("error", { status: 500 }));
  const { source, text } = await ask("Mon pouls est rapide");
  assert.equal(source, "saved");
  assert.match(text, /pouls/);
});
