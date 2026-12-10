import { test } from "node:test";
import assert from "node:assert/strict";
import { makeApp } from "../src/server.js";

async function withServer(fn) {
  const server = makeApp().listen(0);
  const port = server.address().port;
  const base = `http://127.0.0.1:${port}`;
  try { await fn(base); } finally { server.close(); }
}

test("create and list notes", () =>
  withServer(async (base) => {
    const r = await fetch(`${base}/notes`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ text: "hello", tags: ["A"] }),
    });
    assert.equal(r.status, 201);
    const note = await r.json();
    assert.deepEqual(note.tags, ["a"]);
    const list = await (await fetch(`${base}/notes`)).json();
    assert.equal(list.length, 1);
  }));

test("tag filter returns tagged notes", () =>
  withServer(async (base) => {
    const mk = (text, tags) =>
      fetch(`${base}/notes`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ text, tags }),
      });
    await mk("one", ["work"]);
    await mk("two", ["home"]);
    const got = await (await fetch(`${base}/notes?tags=work`)).json();
    assert.equal(got.length, 1);
    assert.equal(got[0].text, "one");
  }));

test("delete removes a note", () =>
  withServer(async (base) => {
    const note = await (await fetch(`${base}/notes`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ text: "bye" }),
    })).json();
    const del = await fetch(`${base}/notes/${note.id}`, { method: "DELETE" });
    assert.equal(del.status, 204);
  }));
