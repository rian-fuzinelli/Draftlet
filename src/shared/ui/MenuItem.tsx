import type { ReactNode } from 'react';

interface MenuItemProps {
  icon?: ReactNode;
  children: ReactNode;
  onClick: () => void;
  tone?: 'danger';
  hint?: ReactNode;
}

/** One choice inside a `Popover` menu. */
export function MenuItem({ icon, children, onClick, tone, hint }: MenuItemProps) {
  return (
    <button role="menuitem" className={`menuitem ${tone ? `menuitem--${tone}` : ''}`} onClick={onClick}>
      {icon && <span className="menuitem__icon">{icon}</span>}
      <span className="menuitem__label">{children}</span>
      {hint && <span className="menuitem__hint">{hint}</span>}
    </button>
  );
}
