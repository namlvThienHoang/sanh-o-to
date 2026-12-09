"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { compareUrl, legacyNames } from "../lib/vehicles";
import { Icon, Mark } from "./icons";

export type Choice = { id: string; label: string };
const key = "sanhoto.compare.v1";
let memory = "";
const listeners = new Set<() => void>();
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}
function read() {
  try { return sessionStorage.getItem(key) ?? memory; } catch { return memory; }
}
function save(choices: Choice[]) {
  memory = JSON.stringify(choices);
  try { sessionStorage.setItem(key, memory); } catch { /* Keep selection in memory. */ }
  listeners.forEach(listener => listener());
}
function useSelection() {
  const value = useSyncExternalStore(subscribe, read, () => "");
  if (!value.startsWith("[")) {
    // Mốc 1 stored comma-separated IDs. Preserve each original configuration.
    return [...new Set(value.split(","))].filter(id => Object.hasOwn(legacyNames, id)).slice(0, 2)
      .map(id => ({ id, label: legacyNames[id] + " (mẫu)" }));
  }
  try {
    const choices: unknown = JSON.parse(value);
    if (!Array.isArray(choices)) return [];
    return choices.filter((v): v is Choice => v && typeof v.id === "string" &&
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v.id) && typeof v.label === "string").slice(0, 2);
  } catch { return []; }
}
export function OpenPair({ first, second }: { first: Choice; second: Choice }) {
  useEffect(() => { save([first, second]); }, [first, second]);
  return null;
}
export function ToggleVehicle({ car, compact = false }: { car: Choice; compact?: boolean }) {
  const choices = useSelection();
  const [warn, setWarn] = useState(false);
  const active = choices.some(v => v.id === car.id);
  function toggle() {
    if (!active && choices.length === 2) { setWarn(true); return; }
    setWarn(false);
    save(active ? choices.filter(v => v.id !== car.id) : [...choices, car]);
  }
  return <div className="toggle-wrap"><button className={compact ? "toggle small" : "toggle"} aria-pressed={active} aria-label={`${active ? "Bỏ" : "Chọn"} ${car.label} ${active ? "khỏi" : "để"} so sánh`} onClick={toggle}>
    <Icon name={active ? "check" : "plus"} size={16}/>{active ? "Đã chọn" : compact ? "So sánh" : "Chọn để so sánh"}
  </button>
    {warn && choices.length === 2 && !active && <p className="notice" role="alert">Đã chọn đủ hai xe. Hãy <a href="#lua-chon">bỏ một xe đang chọn</a> để thêm {car.label}.</p>}
  </div>;
}
export function SelectionBar() {
  const choices = useSelection();
  return <section className="selection-bar" id="lua-chon" aria-label="Lựa chọn so sánh" tabIndex={-1}>
    <strong><Icon name="compare"/> Đã chọn {choices.length}/2</strong>
    <div className="selected-list">{choices.length === 0 ? <span>Chọn hai hồ sơ để so sánh.</span> : choices.map(({ id, label }) =>
      <button key={id} onClick={() => save(choices.filter(item => item.id !== id))} aria-label={`Bỏ ${label} khỏi lựa chọn`}>{label} <Icon name="close" size={14}/></button>)}</div>
    {choices.length === 2 ? <Link className="primary" href={compareUrl(choices.map(v => v.id))}>So sánh ngay <Icon name="arrow"/></Link> : <button className="primary" disabled>So sánh ngay <Icon name="arrow"/></button>}
  </section>;
}
export function Header() {
  const path = usePathname();
  const choices = useSelection();
  const compareHref = choices.length === 2 ? compareUrl(choices.map(v => v.id)) : "/danh-muc#lua-chon";
  return <header className="mast"><div className="frame mast-inner">
    <Link href="/" className="brand" aria-label="Sảnh Ô tô, trang chủ"><Mark/>Sảnh Ô tô</Link>
    <nav aria-label="Điều hướng chính">
      <Link href="/" aria-current={path === "/" ? "page" : undefined}>Trang chủ</Link>
      <Link href="/danh-muc" aria-current={path === "/danh-muc" ? "page" : undefined}>Danh mục xe</Link>
    </nav>
    <Link className="compare-nav" href={compareHref} aria-label={`So sánh, đã chọn ${choices.length} trên 2 xe`}><Icon name="compare"/><span>So sánh</span><b>{choices.length}</b></Link>
  </div></header>;
}
