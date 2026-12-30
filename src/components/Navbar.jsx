import { useEffect, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { BRAND } from '../data/shaktiData';
import { ShaktiMark } from './ShaktiLogo';

const LINKS = [
  { id: 'hero', label: 'Showcase', href: '#hero' },
  { id: 'vision', label: 'About', href: '#vision' },
  { id: 'milestones', label: 'Milestones', href: '#milestones' },
  { id: 'projects', label: 'Projects', href: '#projects' },
  { id: 'contact', label: 'Contact', href: '#contact' },
];

export function Navbar({ onReset, onLight = false }) {
  const headerRef = useRef(null);
  const menuRef = useRef(null);
  const [isWide, setIsWide] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const el = headerRef.current;
    if (!el) return;
    const measure = () => setIsWide(el.clientWidth >= 780);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const menu = menuRef.current;
    if (!menu) return;
    if (isWide) menu.removeAttribute('popover');
    else menu.setAttribute('popover', 'auto');
  }, [isWide]);

  useEffect(() => {
    const menu = menuRef.current;
    if (!menu) return;
    const onToggle = (e) => setMenuOpen(e.newState === 'open');
    menu.addEventListener('toggle', onToggle);
    return () => menu.removeEventListener('toggle', onToggle);
  }, []);

  const open = !isWide && menuOpen;

  return (
    <header
      ref={headerRef}
      className={`site-header${isWide ? ' is-wide' : ''}${onLight ? ' on-light' : ''}`}
    >
      <div className="header-inner">
        <a href="#hero" className="brand-link" onClick={onReset}>
          <ShaktiMark size={24} className="brand-mark" />
          <span className="brand-wordmark">
            <span className="brand-name">{BRAND.name}</span>
            <span className="brand-sub">{BRAND.subName}</span>
          </span>
        </a>

        <nav className="site-nav" aria-label="Primary">
          <button
            className="menu-button"
            type="button"
            popoverTarget="site-menu"
            popoverTargetAction="toggle"
            aria-controls="site-menu"
            aria-expanded={open}
          >
            {open ? <X size={16} aria-hidden="true" /> : <Menu size={16} aria-hidden="true" />}
            <span>{open ? 'Close' : 'Menu'}</span>
          </button>

          <ul id="site-menu" ref={menuRef} className="site-menu">
            {LINKS.map((link) => (
              <li key={link.id}>
                <a
                  href={link.href}
                  aria-current={link.id === 'hero' && !onLight ? 'page' : undefined}
                  onClick={() => {
                    if (!isWide && menuRef.current?.matches?.(':popover-open')) {
                      menuRef.current.hidePopover?.();
                    }
                  }}
                >
                  {link.label}
                </a>
              </li>
            ))}
            <li className="nav-phone-item">
              <a href={`tel:${BRAND.phone.replace(/\s+/g, '')}`} className="nav-phone">
                {BRAND.phone}
              </a>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
