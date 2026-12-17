import { useEffect, useRef, useState } from 'react';

const roles = ['Developer', 'Super admin', 'Viewer'] as const;
type AccountRole = typeof roles[number];

export function ProfileMenu() {
  const [open, setOpen] = useState(false);
  const [activeRole, setActiveRole] = useState<AccountRole>('Super admin');
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const closeOutside = (event: PointerEvent) => {
      if (event.target instanceof Node && !menuRef.current?.contains(event.target)) setOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === 'Escape') setOpen(false); };
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [open]);

  return <div className="profile-menu" ref={menuRef}>
    <button type="button" className="profile-chip" aria-label="Alex Rivera account menu" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((value) => !value)}><span>AR</span></button>
    {open && <div className="profile-popover" role="menu" aria-label="Switch account role">
      <div className="profile-account"><span className="profile-account-avatar">AR</span><div><strong>Alex Rivera</strong><small>alex.rivera@apex.dev</small></div></div>
      <div className="profile-role-heading"><span>Switch role</span><span>Current: {activeRole}</span></div>
      <div className="profile-role-list">{roles.map((role) => <button key={role} type="button" role="menuitemradio" aria-checked={activeRole === role} className={`profile-role-option ${activeRole === role ? 'selected' : ''}`} onClick={() => { setActiveRole(role); setOpen(false); }}><span className="role-indicator"/><span>{role}</span>{activeRole === role && <span className="role-check" aria-hidden="true">✓</span>}</button>)}</div>
      <div className="profile-popover-footer">Role changes apply to this workspace session.</div>
    </div>}
  </div>;
}
