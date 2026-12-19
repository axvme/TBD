import "@testing-library/jest-dom/vitest";
import "fake-indexeddb/auto";
import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";

Object.defineProperty(window, "matchMedia", {
  writable: true,
  configurable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => undefined,
    removeListener: () => undefined,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
    dispatchEvent: () => false,
  }),
});

if (!globalThis.ResizeObserver) {
  class ResizeObserverStub {
    observe(): void {}
    unobserve(): void {}
    disconnect(): void {}
  }
  globalThis.ResizeObserver = ResizeObserverStub as unknown as typeof ResizeObserver;
}

if (!Element.prototype.scrollIntoView) {
  Element.prototype.scrollIntoView = vi.fn();
}

window.scrollTo = () => undefined;

// CodeMirror 6 measures ranges in jsdom, where these layout APIs are missing.
function emptyRectList(): DOMRectList {
  const list = Object.assign([], {
    item: () => null,
  }) as unknown as DOMRectList;
  return list;
}

if (!Range.prototype.getClientRects) {
  Range.prototype.getClientRects = () => emptyRectList();
}
if (!Range.prototype.getBoundingClientRect) {
  Range.prototype.getBoundingClientRect = () => new DOMRect(0, 0, 0, 0);
}
if (!HTMLElement.prototype.getClientRects) {
  HTMLElement.prototype.getClientRects = () => emptyRectList();
}
if (!document.elementFromPoint) {
  document.elementFromPoint = () => null;
}
if (!globalThis.requestAnimationFrame) {
  globalThis.requestAnimationFrame = (callback) =>
    window.setTimeout(() => callback(Date.now()), 0);
  globalThis.cancelAnimationFrame = (handle) => window.clearTimeout(handle);
}

afterEach(() => {
  cleanup();
  localStorage.clear();
  document.documentElement.removeAttribute("data-theme");
});
