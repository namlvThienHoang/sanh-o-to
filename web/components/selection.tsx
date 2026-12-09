"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { compareUrl, nameOf, vehicleById, type Vehicle } from "../lib/vehicles";
import { Icon, Mark } from "./icons";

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
function save(ids: string[]) {
  memory = ids.join(",");
  try { sessionStorage.setItem(key, memory); } catch { /* Keep selection in memory. */ }
  listeners.forEach(listener => listener());
}
function useSelection() {
  const value = useSyncExternalStore(subscribe, read, () => "");
  return [...new Set(value.split(",").filter(id => vehicleById(id)))].slice(0, 2);
}
export function OpenPair({ first, second }: { first: string; second: string }) {
  useEffect(() => { save([first, second]); }, [first, second]);
  return null;
}
export function ToggleVehicle({ car, compact = false }: { car: Vehicle; compact?: boolean }) {
  const ids = useSelection();
  const [warn, setWarn] = useState(false);
  const active = ids.includes(car.id);
  function toggle() {
    if (!active && ids.length === 2) { setWarn(true); return; }
    setWarn(false);
    save(active ? ids.filter(id => id !== car.id) : [...ids, car.id]);
  }
  return <div className="toggle-wrap"><button className={compact ? "toggle small" : "toggle"} aria-pressed={active} aria-label={`${active ? "Bỏ" : "Chọn"} ${nameOf(car)} ${active ? "khỏi" : "để"} so sánh`} onClick={toggle}>
    <Icon name={active ? "check" : "plus"} size={16}/>{active ? "Đã chọn" : compact ? "So sánh" : "Chọn để so sánh"}
  </button>
    {warn && ids.length === 2 && !active && <p className="notice" role="alert">Đã chọn đủ hai xe. Hãy <a href="#lua-chon">bỏ một xe đang chọn</a> để thêm {nameOf(car)}.</p>}
  </div>;
}
export function SelectionBar() {
  const ids = useSelection();
  return <section className="selection-bar" id="lua-chon" aria-label="Lựa chọn so sánh" tabIndex={-1}>
    <strong><Icon name="compare"/> Đã chọn {ids.length}/2</strong>
    <div className="selected-list">{ids.length === 0 ? <span>Chọn hai hồ sơ để so sánh.</span> : ids.map(id =>
      <button key={id} onClick={() => save(ids.filter(item => item !== id))} aria-label={`Bỏ ${nameOf(vehicleById(id)!)} khỏi lựa chọn`}>{nameOf(vehicleById(id)!)} <Icon name="close" size={14}/></button>)}</div>
    {ids.length === 2 ? <Link className="primary" href={compareUrl(ids)}>So sánh ngay <Icon name="arrow"/></Link> : <button className="primary" disabled>So sánh ngay <Icon name="arrow"/></button>}
  </section>;
}
export function Header() {
  const path = usePathname();
  const ids = useSelection();
  const compareHref = ids.length === 2 ? compareUrl(ids) : "/danh-muc#lua-chon";
  return <header className="mast"><div className="frame mast-inner">
    <Link href="/" className="brand" aria-label="Sảnh Ô tô, trang chủ"><Mark/>Sảnh Ô tô</Link>
    <nav aria-label="Điều hướng chính">
      <Link href="/" aria-current={path === "/" ? "page" : undefined}>Trang chủ</Link>
      <Link href="/danh-muc" aria-current={path === "/danh-muc" ? "page" : undefined}>Danh mục xe</Link>
    </nav>
    <Link className="compare-nav" href={compareHref} aria-label={`So sánh, đã chọn ${ids.length} trên 2 xe`}><Icon name="compare"/><span>So sánh</span><b>{ids.length}</b></Link>
  </div></header>;
}
