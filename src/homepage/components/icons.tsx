import type { SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement>;

function BaseIcon({ children, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      {children}
    </svg>
  );
}

export const Shield = (props: IconProps) => <BaseIcon {...props}><path d="M12 3l7 3v6c0 5-3.5 8.5-7 9-3.5-.5-7-4-7-9V6l7-3z" /></BaseIcon>;
export const Menu = (props: IconProps) => <BaseIcon {...props}><path d="M4 6h16M4 12h16M4 18h16" /></BaseIcon>;
export const X = (props: IconProps) => <BaseIcon {...props}><path d="M6 6l12 12M18 6L6 18" /></BaseIcon>;
export const Github = (props: IconProps) => <BaseIcon {...props}><path d="M9 19c-4 1.5-4-2-6-2" /><path d="M15 22v-3.5a3.5 3.5 0 0 0-1-2.7c3.3-.4 6.8-1.7 6.8-7.5A5.8 5.8 0 0 0 19.2 4 5.4 5.4 0 0 0 19 1s-1.3-.4-4.2 1.6a14.4 14.4 0 0 0-7.6 0C4.3.6 3 1 3 1a5.4 5.4 0 0 0-.2 3A5.8 5.8 0 0 0 1.2 8.3c0 5.8 3.5 7.1 6.8 7.5a3.5 3.5 0 0 0-1 2.7V22" /></BaseIcon>;
export const Linkedin = (props: IconProps) => <BaseIcon {...props}><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-12h4v2"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></BaseIcon>;
export const Brain = (props: IconProps) => <BaseIcon {...props}><path d="M9 7a3 3 0 1 1 6 0v10a3 3 0 1 1-6 0z"/><path d="M9 10H7a2 2 0 1 0 0 4h2M15 10h2a2 2 0 1 1 0 4h-2"/></BaseIcon>;
export const Globe = (props: IconProps) => <BaseIcon {...props}><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></BaseIcon>;
export const Zap = (props: IconProps) => <BaseIcon {...props}><path d="M13 2L3 14h7l-1 8 10-12h-7l1-8z"/></BaseIcon>;
export const BarChart3 = (props: IconProps) => <BaseIcon {...props}><path d="M3 3v18h18"/><path d="M8 13v5M12 9v9M16 5v13"/></BaseIcon>;
export const ShieldCheck = (props: IconProps) => <BaseIcon {...props}><path d="M12 3l7 3v6c0 5-3.5 8.5-7 9-3.5-.5-7-4-7-9V6l7-3z"/><path d="M9 12l2 2 4-4"/></BaseIcon>;
export const Rocket = (props: IconProps) => <BaseIcon {...props}><path d="M4 20l4-1 9-9a5 5 0 0 0-7-7l-9 9-1 4 4-1"/><path d="M13 6l5 5"/></BaseIcon>;
export const Mail = (props: IconProps) => <BaseIcon {...props}><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></BaseIcon>;
export const Building2 = (props: IconProps) => <BaseIcon {...props}><path d="M3 22h18"/><path d="M5 22V6l7-3 7 3v16"/><path d="M9 9h1M14 9h1M9 13h1M14 13h1"/></BaseIcon>;
export const UserCheck = (props: IconProps) => <BaseIcon {...props}><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M16 11l2 2 4-4"/></BaseIcon>;
export const Send = (props: IconProps) => <BaseIcon {...props}><path d="M22 2L11 13"/><path d="M22 2L15 22l-4-9-9-4 20-7z"/></BaseIcon>;
export const Cpu = (props: IconProps) => <BaseIcon {...props}><rect x="7" y="7" width="10" height="10" rx="2"/><path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 15h3M1 9h3M1 15h3"/></BaseIcon>;
export const Gauge = (props: IconProps) => <BaseIcon {...props}><path d="M4 15a8 8 0 1 1 16 0"/><path d="M12 15l4-4"/></BaseIcon>;
export const Lock = (props: IconProps) => <BaseIcon {...props}><rect x="4" y="10" width="16" height="10" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3"/></BaseIcon>;
