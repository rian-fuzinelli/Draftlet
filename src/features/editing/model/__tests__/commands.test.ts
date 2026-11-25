import { afterEach, describe, expect, it } from 'vitest';
import { EditorSelection, EditorState } from '@codemirror/state';
import { EditorView } from '@codemirror/view';
import { runFormat, toggleLinePrefix, toggleWrap } from '../commands';

let view: EditorView | null = null;

function edit(doc: string, from: number, to = from) {
  view = new EditorView({
    parent: document.body,
    state: EditorState.create({ doc, selection: EditorSelection.single(from, to) }),
  });
  return view;
}

const text = () => view!.state.doc.toString();
const selected = () => {
  const { from, to } = view!.state.selection.main;
  return view!.state.sliceDoc(from, to);
};

afterEach(() => {
  view?.destroy();
  view = null;
});

describe('toggleWrap', () => {
  it('wraps the selection and keeps it selected', () => {
    toggleWrap(edit('a word here', 2, 6), '**');
    expect(text()).toBe('a **word** here');
    expect(selected()).toBe('word');
  });

  it('inserts a selected placeholder when nothing is selected', () => {
    toggleWrap(edit('', 0), '*', 'italic text');
    expect(text()).toBe('*italic text*');
    expect(selected()).toBe('italic text');
  });

  it('unwraps text that is already wrapped', () => {
    toggleWrap(edit('a **word** here', 4, 8), '**');
    expect(text()).toBe('a word here');
    toggleWrap(edit('**word**', 0, 8), '**');
    expect(text()).toBe('word');
  });
});

describe('toggleLinePrefix', () => {
  it('adds and removes a prefix', () => {
    toggleLinePrefix(edit('quote me', 0), '> ');
    expect(text()).toBe('> quote me');
    toggleLinePrefix(view!, '> ');
    expect(text()).toBe('quote me');
  });

  it('replaces one heading level with another', () => {
    toggleLinePrefix(edit('# Title', 3), '## ');
    expect(text()).toBe('## Title');
  });

  it('numbers ordered list items', () => {
    toggleLinePrefix(edit('one\ntwo\nthree', 0, 13), '1. ');
    expect(text()).toBe('1. one\n2. two\n3. three');
  });
});

describe('runFormat', () => {
  it('inserts a link around the selection', () => {
    runFormat(edit('see docs', 4, 8), 'link');
    expect(text()).toContain('[docs](');
  });

  it('inserts an image', () => {
    runFormat(edit('', 0), 'image');
    expect(text()).toMatch(/^!\[.*\]\(.*\)$/);
  });

  it.each([
    ['codeblock', /```/],
    ['table', /\|.*\|/],
    ['rule', /---/],
    ['strike', /~~struck text~~/],
    ['code', /`code`/],
  ] as const)('inserts a %s', (action, pattern) => {
    runFormat(edit('', 0), action);
    expect(text()).toMatch(pattern);
  });
});
