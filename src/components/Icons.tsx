// Line icons drawn for Seri Kemas. 24px grid, 1.8 stroke, round caps.
import type { SVGProps } from 'react'

type P = SVGProps<SVGSVGElement> & { size?: number }
const base = (size = 24) => ({ width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true, focusable: false })

export const IconHome = ({ size, ...p }: P) => (<svg {...base(size)} {...p}><path d="M3.5 11 12 4l8.5 7" /><path d="M5.5 9.5V20h13V9.5" /><path d="M10 20v-5h4v5" /></svg>)
export const IconSparkle = ({ size, ...p }: P) => (<svg {...base(size)} {...p}><path d="M12 3.5l1.9 5.1 5.1 1.9-5.1 1.9L12 17.5l-1.9-5.1L5 10.5l5.1-1.9z" /><path d="M19 16.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z" /></svg>)
export const IconKey = ({ size, ...p }: P) => (<svg {...base(size)} {...p}><path d="M3.5 9.5h9" /><rect x="3.5" y="9.5" width="17" height="10.5" rx="1.5" /><path d="M8 9.5V6.5a1.5 1.5 0 0 1 1.5-1.5h5A1.5 1.5 0 0 1 16 6.5v3" /><path d="M12 13.5v3" /></svg>)
export const IconRoller = ({ size, ...p }: P) => (<svg {...base(size)} {...p}><rect x="3.5" y="3.5" width="14" height="5" rx="1.5" /><path d="M17.5 6h2a1 1 0 0 1 1 1v3.5a1 1 0 0 1-1 1H11v2.5" /><rect x="9.5" y="14" width="3" height="7" rx="1" /></svg>)
export const IconBuilding = ({ size, ...p }: P) => (<svg {...base(size)} {...p}><rect x="4.5" y="3.5" width="10" height="17" rx="1" /><path d="M14.5 9.5h4a1 1 0 0 1 1 1v10h-5" /><path d="M8 7.5h3M8 11h3M8 14.5h3M10 20.5v-2.5" /></svg>)
export const IconArrow = ({ size = 18, ...p }: P) => (<svg {...base(size)} {...p}><path d="M5 12h14M13 6l6 6-6 6" /></svg>)
export const IconCheck = ({ size, ...p }: P) => (<svg {...base(size)} {...p}><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>)
export const IconClose = ({ size, ...p }: P) => (<svg {...base(size)} {...p}><path d="M6 6l12 12M18 6 6 18" /></svg>)
export const IconChevron = ({ size = 18, ...p }: P) => (<svg {...base(size)} {...p}><path d="M6 9l6 6 6-6" /></svg>)
export const IconLeft = ({ size, ...p }: P) => (<svg {...base(size)} {...p}><path d="M15 5l-7 7 7 7" /></svg>)
export const IconRight = ({ size, ...p }: P) => (<svg {...base(size)} {...p}><path d="M9 5l7 7-7 7" /></svg>)
export const IconPin = ({ size, ...p }: P) => (<svg {...base(size)} {...p}><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z" /><circle cx="12" cy="10" r="2.3" /></svg>)
export const IconClock = ({ size, ...p }: P) => (<svg {...base(size)} {...p}><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></svg>)
export const IconUsers = ({ size, ...p }: P) => (<svg {...base(size)} {...p}><circle cx="9" cy="8.5" r="3" /><path d="M3.5 19a5.5 5.5 0 0 1 11 0" /><circle cx="16.5" cy="9.5" r="2.4" /><path d="M15.5 14.2A4.5 4.5 0 0 1 20.5 19" /></svg>)
export const IconShield = ({ size, ...p }: P) => (<svg {...base(size)} {...p}><path d="M12 3.5 5 6v5.5c0 4.2 3 7.6 7 9 4-1.4 7-4.8 7-9V6z" /><path d="M9 12l2 2 4-4" /></svg>)
export const IconChat = ({ size, ...p }: P) => (<svg {...base(size)} {...p}><path d="M4.5 18.5 5.6 15A7.5 7.5 0 1 1 9 18.3z" /></svg>)
export const IconPhone = ({ size, ...p }: P) => (<svg {...base(size)} {...p}><path d="M6.5 3.5h3l1.5 4-2 1.3a10 10 0 0 0 6.2 6.2l1.3-2 4 1.5v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.5 5.7a2 2 0 0 1 2-2.2z" /></svg>)
export const IconMail = ({ size, ...p }: P) => (<svg {...base(size)} {...p}><rect x="3.5" y="5.5" width="17" height="13" rx="2" /><path d="M4 7l8 6 8-6" /></svg>)
export const IconCopy = ({ size, ...p }: P) => (<svg {...base(size)} {...p}><rect x="8.5" y="8.5" width="11" height="11" rx="2" /><path d="M15.5 8.5v-2a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2" /></svg>)
export const IconDownload = ({ size, ...p }: P) => (<svg {...base(size)} {...p}><path d="M12 4v11M7 10.5l5 5 5-5M5 19.5h14" /></svg>)
export const IconShare = ({ size, ...p }: P) => (<svg {...base(size)} {...p}><circle cx="17.5" cy="6" r="2.5" /><circle cx="6.5" cy="12" r="2.5" /><circle cx="17.5" cy="18" r="2.5" /><path d="M8.7 10.8l6.6-3.6M8.7 13.2l6.6 3.6" /></svg>)
export const IconCamera = ({ size, ...p }: P) => (<svg {...base(size)} {...p}><path d="M4 8.5a2 2 0 0 1 2-2h2l1.5-2h5L16 6.5h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z" /><circle cx="12" cy="12.5" r="3.5" /></svg>)
export const IconPlus = ({ size, ...p }: P) => (<svg {...base(size)} {...p}><path d="M12 5v14M5 12h14" /></svg>)
export const IconMinus = ({ size, ...p }: P) => (<svg {...base(size)} {...p}><path d="M5 12h14" /></svg>)
export const IconExpand = ({ size, ...p }: P) => (<svg {...base(size)} {...p}><path d="M14.5 4.5h5v5M9.5 19.5h-5v-5M19.5 4.5l-6 6M4.5 19.5l6-6" /></svg>)
export const IconCondo = ({ size, ...p }: P) => (<svg {...base(size)} {...p}><rect x="6" y="3" width="12" height="18" rx="1" /><path d="M9 6.5h2M13 6.5h2M9 10h2M13 10h2M9 13.5h2M13 13.5h2M11 21v-3h2v3" /></svg>)
export const IconTerrace = ({ size, ...p }: P) => (<svg {...base(size)} {...p}><path d="M2.5 11 7 7l4.5 4M11.5 11 16 7l4.5 4" /><path d="M3.5 10v10.5h17V10" /><path d="M6 20.5v-4h2.5v4M15 20.5v-4h2.5v4M11.5 11v9.5" /></svg>)
export const IconTownhouse = ({ size, ...p }: P) => (<svg {...base(size)} {...p}><path d="M4 9.5 12 4l8 5.5" /><path d="M5.5 8.5V20.5h13V8.5" /><path d="M9 20.5v-4.5h2.5v4.5M13.5 12h2.5v2.5h-2.5zM8.5 11h2.5v2.5H8.5z" /></svg>)

export const serviceIcon: Record<string, (p: P) => React.JSX.Element> = {
  'regular-home-cleaning': IconHome,
  'deep-cleaning': IconSparkle,
  'move-in-move-out-cleaning': IconKey,
  'post-renovation-cleaning': IconRoller,
  'office-cleaning': IconBuilding,
}
