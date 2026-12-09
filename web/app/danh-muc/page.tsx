import Link from "next/link";
import { groups, type Group } from "../../lib/vehicles";
import { Search, VehicleCard } from "../../components/vehicle-ui";
import { SelectionBar } from "../../components/selection";

import { catalog } from "../../lib/api";
import { LoadError } from "../../components/api-states";

export const metadata = { title: "Danh mục xe · Sảnh Ô tô" };
export default async function Catalog({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.trim() : "";
  const group = typeof params.nhom === "string" && Object.hasOwn(groups, params.nhom) ? params.nhom as Group : undefined;

  function filters(key?: string) {
    const search = new URLSearchParams();
    if (q) search.set("q", q);
    if (key) search.set("nhom", key);
    return search;
  }
  function filterUrl(key?: string) {
    const query = filters(key);
    return "/danh-muc" + (query.size ? "?" + query : "");
  }
  const result = await catalog(filters(group));
  const cars = result?.items ?? [];
  return <main id="noi-dung" className="frame inner">
    <div className="eyebrow">Tra cứu hồ sơ</div><h1>Danh mục xe</h1>
    <div className="filter-row"><Search key={q} value={q} group={group}/>
      <nav className="filter-links" aria-label="Lọc theo nhóm xe">
        <Link aria-current={!group ? "true" : undefined} href={filterUrl()}>Tất cả</Link>
        {Object.entries(groups).map(([key, label]) => <Link key={key} aria-current={group === key ? "true" : undefined} href={filterUrl(key)}>{label}</Link>)}
      </nav>
    </div>
    <SelectionBar/>
    {!result ? <LoadError href={filterUrl(group)}/> : <><div className="results-heading"><h2>{cars.length} hồ sơ{group ? " · " + groups[group] : ""}</h2>{q && <span>Từ khóa “{q}”</span>}</div>
    {cars.length ? <div className="card-grid">{cars.map(car => <VehicleCard key={car.id} car={car} select/>)}</div> :
      <div className="empty"><h3>{q || group ? "Chưa tìm thấy xe phù hợp" : "Danh mục chưa có hồ sơ"}</h3>{(q || group) && <><p>Thử tên hãng, tên mẫu khác hoặc xem lại tất cả hồ sơ.</p><Link className="primary" href="/danh-muc">Xóa bộ lọc</Link></>}</div>}</>}
  </main>;
}
