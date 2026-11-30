import type { ReactNode } from 'react';

type IconProps = { size: number; strokeWidth: number; children: ReactNode };

function Icon({ size, strokeWidth, children }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

export function DownloadIcon({ size = 16 }: { size?: 16 | 18 }) {
  return (
    <Icon size={size} strokeWidth={2}>
      <path d="M12 4v11" />
      <path d="m7 10 5 5 5-5" />
      <path d="M5 20h14" />
    </Icon>
  );
}

export function SunIcon() {
  return (
    <Icon size={18} strokeWidth={1.8}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </Icon>
  );
}

export function MoonIcon() {
  return (
    <Icon size={18} strokeWidth={1.8}>
      <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" />
    </Icon>
  );
}

export function MenuIcon() {
  return (
    <Icon size={18} strokeWidth={1.8}>
      <path d="M4 7h16M4 12h16M4 17h16" />
    </Icon>
  );
}

type ArrowSize = 16 | 22;

export function ArrowRightIcon({ size = 16 }: { size?: ArrowSize }) {
  return (
    <Icon size={size} strokeWidth={2}>
      <path d="M5 12h14" />
      <path d="m13 6 6 6-6 6" />
    </Icon>
  );
}

export function ArrowLeftIcon({ size = 16 }: { size?: ArrowSize }) {
  return (
    <Icon size={size} strokeWidth={2}>
      <path d="M19 12H5" />
      <path d="m11 6-6 6 6 6" />
    </Icon>
  );
}

export function ArrowUpRightIcon({ size = 16 }: { size?: ArrowSize }) {
  return (
    <Icon size={size} strokeWidth={2}>
      <path d="M7 17 17 7" />
      <path d="M8 7h9v9" />
    </Icon>
  );
}

export function ArrowUpIcon() {
  return (
    <Icon size={14} strokeWidth={2}>
      <path d="M12 19V5" />
      <path d="m6 11 6-6 6 6" />
    </Icon>
  );
}

export function MailIcon() {
  return (
    <Icon size={18} strokeWidth={2}>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </Icon>
  );
}

export function CopyIcon() {
  return (
    <Icon size={17} strokeWidth={2}>
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <path d="M5 15V5a2 2 0 0 1 2-2h10" />
    </Icon>
  );
}

export function CheckIcon() {
  return (
    <Icon size={17} strokeWidth={2.2}>
      <path d="m5 12 5 5 9-10" />
    </Icon>
  );
}
