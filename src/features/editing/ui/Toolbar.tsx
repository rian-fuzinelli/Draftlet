import type { ReactNode } from 'react';
import type { EditorView } from '@codemirror/view';
import {
  Bold,
  Code,
  Heading1,
  Heading2,
  Heading3,
  Image,
  Italic,
  Link,
  List,
  ListOrdered,
  Minus,
  Quote,
  SquareCode,
  Strikethrough,
  Table,
} from 'lucide-react';
import { runFormat, type FormatAction } from '../model/commands';
import { modKey } from '../../../shared/lib/platform';

interface Tool {
  action: FormatAction;
  label: string;
  icon: ReactNode;
  keys?: string;
}

const groups: Tool[][] = [
  [
    { action: 'h1', label: 'Heading 1', icon: <Heading1 size={17} /> },
    { action: 'h2', label: 'Heading 2', icon: <Heading2 size={17} /> },
    { action: 'h3', label: 'Heading 3', icon: <Heading3 size={17} /> },
  ],
  [
    { action: 'bold', label: 'Bold', icon: <Bold size={16} />, keys: `${modKey}+B` },
    { action: 'italic', label: 'Italic', icon: <Italic size={16} />, keys: `${modKey}+I` },
    { action: 'strike', label: 'Strikethrough', icon: <Strikethrough size={16} />, keys: `${modKey}+Shift+X` },
    { action: 'code', label: 'Inline code', icon: <Code size={16} />, keys: `${modKey}+E` },
  ],
  [
    { action: 'link', label: 'Link', icon: <Link size={16} />, keys: `${modKey}+K` },
    { action: 'image', label: 'Image', icon: <Image size={16} /> },
  ],
  [
    { action: 'ul', label: 'Bulleted list', icon: <List size={17} /> },
    { action: 'ol', label: 'Numbered list', icon: <ListOrdered size={17} /> },
    { action: 'quote', label: 'Quote', icon: <Quote size={16} /> },
  ],
  [
    { action: 'codeblock', label: 'Code block', icon: <SquareCode size={16} /> },
    { action: 'table', label: 'Table', icon: <Table size={16} /> },
    { action: 'rule', label: 'Divider', icon: <Minus size={17} /> },
  ],
];

export function Toolbar({ view, disabled }: { view: EditorView | null; disabled?: boolean }) {
  return (
    <div className="toolbar" role="toolbar" aria-label="Formatting">
      {groups.map((group, i) => (
        <div className="toolbar__group" key={i}>
          {group.map((tool) => (
            <button
              key={tool.action}
              className="icon-btn tip tip--below"
              data-tip={tool.keys ? `${tool.label}  ${tool.keys}` : tool.label}
              aria-label={tool.keys ? `${tool.label} (${tool.keys})` : tool.label}
              disabled={disabled || !view}
              // Keep the editor's selection: act on mousedown, not focus change.
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => view && runFormat(view, tool.action)}
            >
              {tool.icon}
            </button>
          ))}
        </div>
      ))}
    </div>
  );
}
