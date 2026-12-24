// Shared set-up for every Vitest file: DOM matchers, cleanup, and the few
// browser APIs jsdom does not provide.
import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach, vi } from 'vitest';
import { mediaQueryList } from './factories';

// matchMedia: report "no match" unless a test overrides it with `mockMatchMedia`.
const noMatch = (query: string) => mediaQueryList(query, false);
Object.defineProperty(window, 'matchMedia', { configurable: true, writable: true, value: noMatch });

// <dialog>: jsdom knows the element but not its modal methods.
const dialogProto = HTMLDialogElement.prototype as HTMLDialogElement & Record<string, unknown>;
if (typeof dialogProto.showModal !== 'function') {
  dialogProto.showModal = function showModal(this: HTMLDialogElement) {
    this.setAttribute('open', '');
  };
}
if (typeof dialogProto.close !== 'function') {
  dialogProto.close = function close(this: HTMLDialogElement) {
    this.removeAttribute('open');
    this.dispatchEvent(new Event('close'));
  };
}

// CodeMirror measures text with Range geometry, which jsdom leaves out.
const emptyRect = () => ({ x: 0, y: 0, top: 0, left: 0, right: 0, bottom: 0, width: 0, height: 0, toJSON: () => ({}) }) as DOMRect;
if (typeof Range.prototype.getClientRects !== 'function') {
  Range.prototype.getClientRects = () => Object.assign([], { item: () => null }) as unknown as DOMRectList;
}
if (typeof Range.prototype.getBoundingClientRect !== 'function') {
  Range.prototype.getBoundingClientRect = emptyRect;
}

// Downloads: exports create object URLs, which jsdom does not implement.
if (!URL.createObjectURL) URL.createObjectURL = () => 'blob:draftlet-test';
if (!URL.revokeObjectURL) URL.revokeObjectURL = () => {};

beforeEach(() => {
  window.matchMedia = noMatch;
  localStorage.clear();
  delete document.documentElement.dataset.theme;
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
});
