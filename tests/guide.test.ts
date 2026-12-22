import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { getDict, LANGS } from "../src/i18n";
import { GUIDE } from "../src/i18n/guide";
import { PAGES, WORDS } from "../src/lib/guide";

const shape = (value: unknown): unknown =>
  typeof value === "string" ? "text" : Array.isArray(value) ? value.map(shape) : Object.fromEntries(Object.entries(value as object).map(([key, child]) => [key, shape(child)]));

test("the manual says the same things in the three languages", () => {
  for (const lang of LANGS) assert.deepEqual(shape(GUIDE[lang]), shape(GUIDE.fr), lang);
  assert.deepEqual(Object.keys(GUIDE.fr.pages).sort(), [...PAGES].sort());
  for (const word of Object.values(WORDS).flat()) assert.ok(getDict("fr").glossary.terms[word], word);
});

test("every numbered explanation has its picture, with as many numbers", () => {
  const shots = JSON.parse(readFileSync("src/lib/guide-shots.json", "utf8")) as Record<string, Record<string, { marks: number[][] }>>;
  for (const lang of LANGS)
    for (const page of PAGES)
      for (const [id, { marks }] of Object.entries(GUIDE[lang].pages[page].sections)) {
        if (!marks) continue;
        assert.equal(shots[`${page}/${id}`]?.[lang]?.marks.length, marks.length, `${lang} ${page}/${id}`);
        assert.ok(existsSync(`public/guide/${lang}/${page}-${id}.webp`), `${lang} ${page}-${id}.webp`);
      }
});
