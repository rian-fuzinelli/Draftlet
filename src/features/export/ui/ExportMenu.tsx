import { Download, FileCode, FileText } from 'lucide-react';
import { MenuItem } from '../../../shared/ui/MenuItem';
import { Popover } from '../../../shared/ui/Popover';
import type { ExportFormat } from '../model/export';

interface ExportMenuProps {
  onExport: (format: ExportFormat) => void;
  disabled?: boolean;
}

/** The Export button and its menu of download formats. */
export function ExportMenu({ onExport, disabled }: ExportMenuProps) {
  return (
    <Popover
      trigger={({ toggle, ...aria }) => (
        <button className="btn btn--primary btn--sm" onClick={toggle} disabled={disabled} {...aria}>
          <Download size={15} />
          <span className="hide-xs">Export</span>
        </button>
      )}
    >
      {(close) => (
        <>
          <p className="menu-label">Download this draft as</p>
          <MenuItem icon={<FileText size={16} />} hint=".md" onClick={() => (close(), onExport('md'))}>
            Markdown
            <small>The source, exactly as written</small>
          </MenuItem>
          <MenuItem icon={<FileCode size={16} />} hint=".html" onClick={() => (close(), onExport('html'))}>
            HTML page
            <small>Standalone, styled, opens anywhere</small>
          </MenuItem>
        </>
      )}
    </Popover>
  );
}
