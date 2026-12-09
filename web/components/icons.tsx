import type { CSSProperties } from "react";

const paths = {
  search: <><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></>,
  arrow: <path d="M4 12h15m-6-6 6 6-6 6"/>,
  up: <path d="M6 18 18 6M7 6h11v11"/>,
  left: <path d="m14 6-6 6 6 6"/>,
  right: <path d="m10 6 6 6-6 6"/>,
  compare: <><path d="M3 7h17l-4-4m5 14H4l4 4"/></>,
  plus: <path d="M12 5v14M5 12h14"/>,
  check: <path d="m4 12 5 5L20 6"/>,
  close: <path d="m6 6 12 12M6 18 18 6"/>,
};
export type IconName = keyof typeof paths;
export function Icon({ name, size = 18, style }: { name: IconName; size?: number; style?: CSSProperties }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" style={style}>{paths[name]}</svg>;
}
export function Mark() {
  return <span aria-hidden="true" className="brand-mark"><i/><i/><i/></span>;
}
