import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { externalLinkAttrs, isExternal } from '../../config/navigation';

interface NavItem {
  label: string;
  href: string;
}

interface MobileMenuProps {
  navItems: NavItem[];
  siteName: string;
}

export default function MobileMenu({ navItems, siteName }: MobileMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const openButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!isOpen) return;
    const openButton = openButtonRef.current;
    closeButtonRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
      openButton?.focus();
    };
  }, [isOpen]);

  const overlay = (
    <div
      id="mobile-menu"
      role="dialog"
      aria-modal="true"
      aria-label={`${siteName} menu`}
      inert={!isOpen}
      className={`fixed inset-0 z-[60] flex flex-col bg-brand-dark/95 backdrop-blur-sm transition-opacity duration-300 md:hidden ${
        isOpen ? 'opacity-100' : 'pointer-events-none opacity-0'
      }`}
    >
      <div className="flex h-16 items-center justify-between px-4 sm:px-6">
        <a
          href="/"
          className="font-heading text-xl tracking-wider text-brand-accent uppercase sm:text-2xl"
        >
          {siteName}
        </a>
        <button
          ref={closeButtonRef}
          type="button"
          onClick={() => setIsOpen(false)}
          className="flex h-10 w-10 items-center justify-center text-brand-light transition-colors hover:text-brand-accent"
          aria-label="Close menu"
        >
          <svg
            className="h-6 w-6"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>

      <nav aria-label="Mobile" className="flex flex-1 items-center justify-center">
        <ul className="flex flex-col items-center gap-8">
          {navItems.map((item) => (
            <li key={item.href}>
              <a
                href={item.href}
                {...externalLinkAttrs(item.href)}
                onClick={() => setIsOpen(false)}
                className="font-heading text-2xl tracking-wider text-brand-light uppercase transition-colors hover:text-brand-accent"
              >
                {item.label}
                {isExternal(item.href) && <span className="sr-only"> (opens in a new tab)</span>}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );

  return (
    <>
      <button
        ref={openButtonRef}
        type="button"
        onClick={() => setIsOpen(true)}
        className="flex h-10 w-10 flex-col items-center justify-center gap-1.5 text-brand-light md:hidden"
        aria-label="Open menu"
        aria-controls="mobile-menu"
        aria-expanded={isOpen}
      >
        <span className="block h-0.5 w-6 bg-current" />
        <span className="block h-0.5 w-6 bg-current" />
        <span className="block h-0.5 w-6 bg-current" />
      </button>
      {/* Portal to <body>: the header's backdrop-blur would otherwise trap this fixed overlay inside the header. */}
      {mounted && createPortal(overlay, document.body)}
    </>
  );
}
