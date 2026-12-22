// Used by the smoke test and by the visitors of `pnpm ops visit`.
import assert from "node:assert/strict";

const unescape = (text) => text.replaceAll("&quot;", '"').replaceAll("&#x27;", "'").replaceAll("&amp;", "&");

/** One person's browser: keeps its cookie and sends forms without JavaScript. */
export const personOn = (base) => class Person {
  cookie = "";

  async open(path, init = {}) {
    const response = await fetch(base + path, { redirect: "manual", ...init, headers: { ...init.headers, cookie: this.cookie } });
    for (const line of response.headers.getSetCookie()) {
      const [pair] = line.split(";");
      if (pair.startsWith("epicurus=")) this.cookie = pair === "epicurus=" ? "" : pair;
    }
    return response;
  }

  /** Fills the form that contains `marker` and sends it. */
  async submit(path, marker, values = {}) {
    const html = await (await this.open(path)).text();
    const form = html.match(/<form[\s\S]*?<\/form>/g)?.find((part) => part.includes(marker));
    assert.ok(form, `no form with ${marker} on ${path}`);
    const body = new FormData();
    for (const [input] of form.matchAll(/<input[^>]*type="hidden"[^>]*>/g)) {
      const read = (name) => unescape(input.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1] ?? "");
      body.append(read("name"), read("value"));
    }
    for (const [name, value] of Object.entries(values)) body.set(name, value);
    return this.open(path, { method: "POST", body, headers: { origin: base } });
  }

  live = async (query = "") => (await this.open(`/api/live${query}`)).json();
  post = (path, body) => this.open(path, { method: "POST", body: JSON.stringify(body) });
  ask = (body) => this.post("/api/chat", body);
};
