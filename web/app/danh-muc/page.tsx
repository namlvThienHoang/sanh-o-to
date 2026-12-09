import Link from "next/link";
import { groups, nameOf, vehicles, type Group } from "../../lib/vehicles";
import { Search, VehicleCard } from "../../components/vehicle-ui";
import { SelectionBar } from "../../components/selection";

export const metadata = { title: "Danh mục xe · Sảnh Ô tô" };
function normalize(value: string) {
  return value.toLocaleLowerCase("vi").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/[\s-]+/g, "");
}
export default async function Catalog({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.trim() : "";
  const group = typeof params.nhom === "string" && Object.hasOwn(groups, params.nhom) ? params.nhom as Group : undefined;
  const cars = vehicles.filter(v => (!group || v.group === group) && normalize(v.make + " " + nameOf(v)).includes(normalize(q)));
  function filterUrl(key?: string) {
    const search = new URLSearchParams();
    if (q) search.set("q", q);
    if (key) search.set("nhom", key);
    return "/danh-muc" + (search.size ? "?" + search : "");
  }
  return <main id="noi-dung" className="frame inner">
    <div className="eyebrow">Tra cứu hồ sơ</div><h1>Danh mục xe</h1>
    <div className="filter-row"><Search key={q} value={q} group={group}/>
      <nav className="filter-links" aria-label="Lọc theo nhóm xe">
        <Link aria-current={!group ? "true" : undefined} href={filterUrl()}>Tất cả</Link>
        {Object.entries(groups).map(([key, label]) => <Link key={key} aria-current={group === key ? "true" : undefined} href={filterUrl(key)}>{label}</Link>)}
      </nav>
    </div>
    <SelectionBar/>
    <div className="results-heading"><h2>{cars.length} hồ sơ{group ? " · " + groups[group] : ""}</h2>{q && <span>Từ khóa “{q}”</span>}</div>
    {cars.length ? <div className="card-grid">{cars.map(car => <VehicleCard key={car.id} car={car} select/>)}</div> :
      <div className="empty"><h3>Chưa tìm thấy xe phù hợp</h3><p>Thử tên hãng, tên mẫu khác hoặc xem lại tất cả hồ sơ.</p><Link className="primary" href="/danh-muc">Xóa bộ lọc</Link></div>}
  </main>;
}
