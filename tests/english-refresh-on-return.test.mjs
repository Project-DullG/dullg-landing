import assert from "node:assert/strict";
import test from "node:test";
import { refreshOnReturn } from "../lib/english/refresh-on-return.ts";

function setup(t) {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const doc = Object.assign(new EventTarget(), { visibilityState: "visible" });
  const win = new EventTarget();
  let reads = 0;
  const stop = refreshOnReturn(() => reads++, doc, win);
  t.after(stop);
  return {
    fire: (name, persisted = false) =>
      win.dispatchEvent(Object.assign(new Event(name), { persisted })),
    visible: (flag) => {
      doc.visibilityState = flag ? "visible" : "hidden";
      doc.dispatchEvent(new Event("visibilitychange"));
    },
    settle: () => t.mock.timers.tick(150),
    count: () => reads,
    stop,
  };
}

test("first paint, initial pageshow and focus do not duplicate a session read", (t) => {
  const x = setup(t);
  x.fire("pageshow");
  x.fire("focus");
  x.visible(true);
  x.settle();
  assert.equal(x.count(), 0);
});

test("focus and visibility changes from one tab switch trigger one read, in either order", (t) => {
  const x = setup(t);
  x.fire("blur");
  x.visible(false);
  x.fire("focus");
  x.settle();
  assert.equal(x.count(), 0);
  x.visible(true);
  x.fire("focus");
  x.settle();
  x.fire("focus");
  x.settle();
  assert.equal(x.count(), 1);
  x.visible(false);
  x.visible(true);
  x.fire("focus");
  x.settle();
  assert.equal(x.count(), 2);
});

test("a restored document refreshes once, but hiding again postpones a pending read", (t) => {
  const x = setup(t);
  x.fire("pageshow", true);
  x.fire("focus");
  x.visible(false);
  x.settle();
  assert.equal(x.count(), 0);
  x.visible(true);
  x.settle();
  assert.equal(x.count(), 1);
  x.fire("pageshow", true);
  x.settle();
  assert.equal(x.count(), 2);
});

test("unmount cancels the timer and removes every return listener", (t) => {
  const x = setup(t);
  x.fire("blur");
  x.fire("focus");
  x.stop();
  x.settle();
  x.fire("pageshow", true);
  x.visible(false);
  x.visible(true);
  x.fire("blur");
  x.fire("focus");
  x.settle();
  assert.equal(x.count(), 0);
});
