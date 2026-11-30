import type { ReactNode } from "react";
const P = (d: ReactNode) => (props: { size?: number }) => (
  <svg width={props.size ?? 20} height={props.size ?? 20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>
);
export const IHome = P(<><path d="M3 11l9-8 9 8" /><path d="M5 10v10h14V10" /></>);
export const IFolder = P(<path d="M3 6h6l2 2h10v11H3z" />);
export const ITask = P(<><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M8 9l2 2 4-4M8 16h8" /></>);
export const IOffer = P(<><path d="M4 7l8-4 8 4v10l-8 4-8-4z" /><path d="M4 7l8 4 8-4M12 11v10" /></>);
export const IMoney = P(<><rect x="3" y="6" width="18" height="12" rx="2" /><circle cx="12" cy="12" r="3" /></>);
export const IChat = P(<path d="M4 5h16v11H9l-5 4z" />);
export const IBell = P(<><path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z" /><path d="M10 21h4" /></>);
export const IUser = P(<><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 4-6 8-6s8 2 8 6" /></>);
export const IUsers = P(<><circle cx="9" cy="8" r="3.5" /><path d="M2 20c0-3.5 3.5-5 7-5s7 1.5 7 5M16 5a3.5 3.5 0 0 1 0 6.5M18 15c2.5.5 4 2 4 5" /></>);
export const ICal = P(<><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></>);
export const IMega = P(<><path d="M3 11v3l12 5V6z" /><path d="M15 9a3 3 0 0 1 0 6M6 14l1 5h3l-1-4" /></>);
export const IShield = P(<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" />);
export const ICheck = P(<path d="M5 12l5 5 9-10" />);
export const IMenu = P(<path d="M4 7h16M4 12h16M4 17h16" />);
export const IOut = P(<><path d="M10 4H5v16h5" /><path d="M15 8l5 4-5 4M20 12H9" /></>);
export const IPlus = P(<path d="M12 5v14M5 12h14" />);
export const IList = P(<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />);
export const IBox = P(<><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M3 12h18M9 7V4h6v3" /></>);
export const IDownload = P(<path d="M12 4v11M7 11l5 5 5-5M5 20h14" />);
