import type { SVGProps } from "react";

interface IconProps extends Omit<SVGProps<SVGSVGElement>, "fill"> {
  size?: number;
  fill?: boolean;
}

function makeIcon(paths: React.ReactNode, opts?: { sw?: number }) {
  return function Icon({ size = 18, fill = false, ...props }: IconProps) {
    return (
      <svg
        viewBox="0 0 24 24"
        width={size}
        height={size}
        fill={fill ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth={opts?.sw ?? 1.7}
        strokeLinecap="round"
        strokeLinejoin="round"
        {...props}
      >
        {paths}
      </svg>
    );
  };
}

export const MarketIcon   = makeIcon(<><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></>);
export const EyeIcon      = makeIcon(<><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="2.6"/></>);
export const BellIcon     = makeIcon(<><path d="M6 9a6 6 0 1 1 12 0c0 5 2 6 2 6H4s2-1 2-6Z"/><path d="M10 20a2 2 0 0 0 4 0"/></>);
export const BellPlusIcon = makeIcon(<><path d="M19.3 13.6C19.7 14.7 20 15 20 15H4s2-1 2-6a6 6 0 0 1 8.5-5.4"/><path d="M10 20a2 2 0 0 0 4 0"/><path d="M18 3v5M15.5 5.5h5"/></>);
export const WalletIcon   = makeIcon(<><rect x="3" y="6" width="18" height="14" rx="2.5"/><path d="M3 10h18"/><circle cx="16.5" cy="14" r="1.3" fill="currentColor" stroke="none"/></>);
export const LayersIcon   = makeIcon(<><path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 13 9 5 9-5"/></>);
export const SearchIcon   = makeIcon(<><circle cx="11" cy="11" r="7"/><path d="m21 21-4-4"/></>);
export const ArbiIcon     = makeIcon(<><path d="M7 7h11M7 7l3-3M7 7l3 3"/><path d="M17 17H6M17 17l-3-3M17 17l-3 3"/></>);
export const TrendIcon    = makeIcon(<><path d="M3 17l6-6 4 4 8-8"/><path d="M21 7v5h-5"/></>);
export const TrendDownIcon= makeIcon(<><path d="M3 7l6 6 4-4 8 8"/><path d="M21 17v-5h-5"/></>);
export const ClockIcon    = makeIcon(<><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>);
export const FilterIcon   = makeIcon(<><path d="M3 5h18M6 12h12M10 19h4"/></>);
export const SlidersIcon  = makeIcon(<><path d="M4 6h10M18 6h2M4 12h2M10 12h10M4 18h7M15 18h5"/><circle cx="16" cy="6" r="2"/><circle cx="8" cy="12" r="2"/><circle cx="13" cy="18" r="2"/></>);
export const XIcon        = makeIcon(<><path d="M6 6l12 12M18 6 6 18"/></>, { sw: 1.9 });
export const CheckIcon    = makeIcon(<><path d="M5 12.5 10 17l9-10"/></>, { sw: 2 });
export const ChevRightIcon= makeIcon(<><path d="m9 6 6 6-6 6"/></>);
export const ChevDownIcon = makeIcon(<><path d="m6 9 6 6 6-6"/></>);
export const ExtIcon      = makeIcon(<><path d="M14 4h6v6"/><path d="M20 4 10 14"/><path d="M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5"/></>);
export const PlusIcon     = makeIcon(<><path d="M12 5v14M5 12h14"/></>, { sw: 1.9 });
export const TrashIcon    = makeIcon(<><path d="M4 7h16M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M6 7l1 13a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-13"/></>);
export const DollarIcon   = makeIcon(<><path d="M12 2v20M16.5 6.5C16 5 14.5 4 12 4 9 4 7.5 5.5 7.5 7.5S9.5 11 12 11s4.5 1 4.5 3.5S14.5 19 12 19c-2.5 0-4-1-4.5-2.5"/></>);
export const PctIcon      = makeIcon(<><circle cx="7" cy="7" r="2.5"/><circle cx="17" cy="17" r="2.5"/><path d="M6 18 18 6"/></>);
export const DiceIcon     = makeIcon(<><rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="9" r="1.2" fill="currentColor" stroke="none"/><circle cx="15" cy="15" r="1.2" fill="currentColor" stroke="none"/><circle cx="15" cy="9" r="1.2" fill="currentColor" stroke="none"/><circle cx="9" cy="15" r="1.2" fill="currentColor" stroke="none"/></>);
export const TagIcon      = makeIcon(<><path d="M3 11.5V4a1 1 0 0 1 1-1h7.5a2 2 0 0 1 1.4.6l7 7a2 2 0 0 1 0 2.8l-6.5 6.5a2 2 0 0 1-2.8 0l-7-7a2 2 0 0 1-.6-1.4Z"/><circle cx="7.5" cy="7.5" r="1.4" fill="currentColor" stroke="none"/></>);
export const MailIcon     = makeIcon(<><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></>);
export const DiscordIcon  = makeIcon(<><path d="M8 12.5h.01M16 12.5h.01"/><path d="M7 18s-3-1-4-4c-1-4 1-8 1-8 1.5-1 4-1.5 4-1.5l.5 1.5h3l.5-1.5s2.5.5 4 1.5c0 0 2 4 1 8-1 3-4 4-4 4l-1-1.5"/></>);
export const SettingsIcon = makeIcon(<><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-2.7 1.1V21a2 2 0 0 1-4 0v-.2a1.6 1.6 0 0 0-2.7-1.1l-.1.1A2 2 0 1 1 4.5 17l.1-.1A1.6 1.6 0 0 0 4 15a2 2 0 0 1 0-4 1.6 1.6 0 0 0 .6-2.6L4.5 8a2 2 0 1 1 2.8-2.8l.1.1A1.6 1.6 0 0 0 10 4.6V4a2 2 0 0 1 4 0v.2a1.6 1.6 0 0 0 2.7 1.1l.1-.1A2 2 0 1 1 19.5 8l-.1.1A1.6 1.6 0 0 0 19.4 11a2 2 0 0 1 0 4Z"/></>, { sw: 1.4 });
export const LogoIcon     = makeIcon(<><path d="M12 2 3 6v6c0 5 4 8 9 10 5-2 9-5 9-10V6l-9-4Z"/><path d="m9 12 2 2 4-4"/></>, { sw: 1.7 });
export const FlameIcon    = makeIcon(<><path d="M12 22c4 0 7-2.5 7-7 0-4-3-6-3-9 0 0-2 1.5-3 4-1-1.5-1-4-1-5-2 1.5-5 4.5-5 10 0 4.5 3 7 5 7Z"/></>);
export const InboxIcon    = makeIcon(<><path d="M3 12h5l2 3h4l2-3h5"/><path d="M5 5h14a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z"/></>);
export const StarIcon     = makeIcon(<><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17.5 6.6 20l1-6.1L3.2 9.5l6.1-.9L12 3Z"/></>);
export const InfoIcon     = makeIcon(<><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></>);
export const ZapIcon      = makeIcon(<><path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z"/></>);
export const RefreshIcon  = makeIcon(<><path d="M3 12a9 9 0 0 1 15-6.7L21 8M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15 6.7L3 16M3 21v-5h5"/></>);
