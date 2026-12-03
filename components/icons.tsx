import type { SVGProps } from "react";

// Small line icons, drawn inline so they take the text color.
type P = SVGProps<SVGSVGElement>;

function Svg({ children, ...props }: P) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={20}
      height={20}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      {...props}
    >
      {children}
    </svg>
  );
}

export const WhatsAppIcon = (p: P) => (
  <Svg {...p}>
    <path d="M3.5 20.5l1.3-4.2A8.5 8.5 0 1 1 8 19.4z" />
    <path
      d="M9 8.6c.2-.5.5-.6.8-.6h.5c.2 0 .4.1.5.4l.7 1.6c.1.2 0 .5-.1.7l-.5.6c-.1.2-.1.4 0 .6.5.9 1.3 1.7 2.3 2.2.2.1.4.1.6-.1l.6-.6c.2-.2.4-.2.7-.1l1.5.7c.3.1.4.3.4.6v.5c0 .4-.2.7-.6.9-.6.3-1.5.4-2.6 0-2-.7-3.7-2.4-4.5-4.3-.4-1-.4-2 .2-2.6z"
      fill="currentColor"
      stroke="none"
    />
  </Svg>
);
export const PhoneIcon = (p: P) => (
  <Svg {...p}>
    <path d="M5 4h3.5l1.7 4.3-2.2 1.4a11 11 0 0 0 6.3 6.3l1.4-2.2L20 15.5V19a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1z" />
  </Svg>
);
export const InstagramIcon = (p: P) => (
  <Svg {...p}>
    <rect x="3.5" y="3.5" width="17" height="17" rx="4.5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.2" cy="6.8" r="0.6" fill="currentColor" />
  </Svg>
);
export const ArrowIcon = (p: P) => (
  <Svg {...p}>
    <path d="M4 12h16m-6-6 6 6-6 6" />
  </Svg>
);
export const ArrowLeftIcon = (p: P) => (
  <Svg {...p}>
    <path d="M20 12H4m6-6-6 6 6 6" />
  </Svg>
);
export const PinIcon = (p: P) => (
  <Svg {...p}>
    <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" />
    <circle cx="12" cy="9.5" r="2.5" />
  </Svg>
);
export const MenuIcon = (p: P) => (
  <Svg {...p}>
    <path d="M4 8h16M4 16h16" />
  </Svg>
);
export const CloseIcon = (p: P) => (
  <Svg {...p}>
    <path d="M6 6l12 12M18 6 6 18" />
  </Svg>
);
export const SearchIcon = (p: P) => (
  <Svg {...p}>
    <circle cx="11" cy="11" r="6.5" />
    <path d="m20 20-4.2-4.2" />
  </Svg>
);
export const SortIcon = (p: P) => (
  <Svg {...p}>
    <path d="M7 4v16m0 0-3-3m3 3 3-3M17 20V4m0 0-3 3m3-3 3 3" />
  </Svg>
);
export const ShareIcon = (p: P) => (
  <Svg {...p}>
    <path d="M12 15V3m0 0L8 7m4-4 4 4M5 12v7a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-7" />
  </Svg>
);
export const CalendarIcon = (p: P) => (
  <Svg {...p}>
    <rect x="3.5" y="5" width="17" height="15" rx="1" />
    <path d="M3.5 10h17M8 3v4m8-4v4" />
  </Svg>
);
export const RoadIcon = (p: P) => (
  <Svg {...p}>
    <path d="M8 3 4 21m12-18 4 18M12 4v3m0 4v3m0 4v3" />
  </Svg>
);
export const BoltIcon = (p: P) => (
  <Svg {...p}>
    <path d="M13 3 5 13.5h6L10 21l8-10.5h-6z" />
  </Svg>
);
export const EngineIcon = (p: P) => (
  <Svg {...p}>
    <path d="M4 10v6m0-3h2m0-4h3l1-2h5l1 2h2v3h2v-2h1v6h-1v-2h-2v3h-3l-2 2H9l-1-2H6V9z" />
  </Svg>
);
export const FuelIcon = (p: P) => (
  <Svg {...p}>
    <path d="M5 20V5a1 1 0 0 1 1-1h7a1 1 0 0 1 1 1v15M3.5 20h12M5 10h9" />
    <path d="M14 8h2a2 2 0 0 1 2 2v6a1.5 1.5 0 0 0 3 0V9l-2.5-2.5" />
  </Svg>
);
export const GearIcon = (p: P) => (
  <Svg {...p}>
    <circle cx="6" cy="6" r="1.8" />
    <circle cx="12" cy="6" r="1.8" />
    <circle cx="18" cy="6" r="1.8" />
    <circle cx="6" cy="18" r="1.8" />
    <circle cx="12" cy="18" r="1.8" />
    <path d="M6 7.8v8.4M12 7.8v8.4M18 7.8V12H6" />
  </Svg>
);
export const CarIcon = (p: P) => (
  <Svg {...p}>
    <path d="M3 17h2m14 0h2M5 17a2 2 0 1 0 4 0 2 2 0 1 0-4 0m10 0a2 2 0 1 0 4 0 2 2 0 1 0-4 0M9 17h6M3 17v-4l2-5h9l3 5h2.5a1.5 1.5 0 0 1 1.5 1.5V17" />
  </Svg>
);
export const CardIcon = (p: P) => (
  <Svg {...p}>
    <rect x="3" y="6" width="18" height="13" rx="1.5" />
    <path d="M3 10h18M7 15h4" />
  </Svg>
);
export const PhotosIcon = (p: P) => (
  <Svg {...p}>
    <rect x="3.5" y="5.5" width="17" height="13" rx="1" />
    <path d="m3.5 15 5-4 4 3 3-2 5 4" />
  </Svg>
);
export const CheckIcon = (p: P) => (
  <Svg {...p}>
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </Svg>
);
export const ChevronIcon = (p: P) => (
  <Svg {...p}>
    <path d="m6.5 9.5 5.5 5.5 5.5-5.5" />
  </Svg>
);
/** Drive: two wheels on an axle */
export const DriveIcon = (p: P) => (
  <Svg {...p}>
    <rect x="3" y="4" width="4" height="6" rx="1" />
    <rect x="17" y="4" width="4" height="6" rx="1" />
    <rect x="3" y="14" width="4" height="6" rx="1" />
    <rect x="17" y="14" width="4" height="6" rx="1" />
    <path d="M7 7h10M7 17h10M12 7v10" />
  </Svg>
);
/** Colour: a drop of paint */
export const DropIcon = (p: P) => (
  <Svg {...p}>
    <path d="M12 3.5c3 3.6 5.5 6.9 5.5 10a5.5 5.5 0 0 1-11 0c0-3.1 2.5-6.4 5.5-10z" />
  </Svg>
);
/** Condition: a seal */
export const SealIcon = (p: P) => (
  <Svg {...p}>
    <circle cx="12" cy="10" r="6" />
    <path d="M9 15.2 8 21l4-2 4 2-1-5.8" />
    <path d="m9.8 10 1.5 1.5 3-3" />
  </Svg>
);
/** Filters: sliders */
export const FilterIcon = (p: P) => (
  <Svg {...p}>
    <path d="M4 7h10M18 7h2M4 17h2M10 17h10" />
    <circle cx="16" cy="7" r="2" />
    <circle cx="8" cy="17" r="2" />
  </Svg>
);

/** Five-point star; filled when `on` (picked for the home page slider) */
export const StarIcon = ({ on, ...p }: P & { on?: boolean }) => (
  <Svg {...p}>
    <path
      d="m12 3.2 2.7 5.5 6 .9-4.35 4.25 1.03 6L12 17l-5.38 2.85 1.03-6L3.3 9.6l6-.9Z"
      fill={on ? "currentColor" : "none"}
    />
  </Svg>
);
