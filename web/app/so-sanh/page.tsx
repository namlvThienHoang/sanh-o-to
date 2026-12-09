import Link from "next/link";
import { detailUrl, groups, nameOf, specifications, vehicleById } from "../../lib/vehicles";
import { OpenPair } from "../../components/selection";
import { Icon } from "../../components/icons";
import { Photo } from "../../components/vehicle-ui";

export const metadata = { title: "So sánh xe · Sảnh Ô tô" };
export default async function Compare({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { a, b } = await searchParams;
  const first = typeof a === "string" && vehicleById(a);
  const second = typeof b === "string" && vehicleById(b);
  if (!first || !second || first.id === second.id) return <main id="noi-dung" className="frame inner">
    <div className="eyebrow">So sánh xe</div><h1>Cặp xe chưa hợp lệ</h1>
    <p className="intro">{a === b && first ? "Hai hồ sơ trong đường dẫn bị trùng." : "Đường dẫn thiếu hồ sơ hoặc có định danh xe không hợp lệ."} Hãy chọn hai xe khác nhau trong danh mục.</p>
    <Link className="primary" href="/danh-muc">Về danh mục xe <Icon name="arrow"/></Link>
  </main>;
  const cars = [first, second];
  return <main id="noi-dung" className="frame inner comparison">
    <OpenPair first={first.id} second={second.id}/>
    <div className="eyebrow">Đối chiếu hồ sơ</div>
    <div className="section-heading"><h1>So sánh xe</h1><Link className="text-link" href="/danh-muc#lua-chon"><Icon name="compare"/> Đổi xe</Link></div>
    <div className="table-scroll" role="region" aria-label="Bảng so sánh hai xe" tabIndex={0}>
      <table><caption className="sr-only">Đối chiếu {nameOf(first)} và {nameOf(second)}</caption>
        <colgroup><col className="criterion"/><col/><col/></colgroup><thead><tr>
          <th scope="col" className="axis"><span className="axis-icon"><Icon name="compare" size={24}/></span>Tiêu chí</th>
          {cars.map(car => <th scope="col" key={car.id} className="car-head">
            <div className="compare-photo"><Photo car={car} priority/></div>
            <div className="car-heading"><span className="kicker">{groups[car.group]} · {car.year}</span><strong>{nameOf(car)}</strong>
            <span className="trim">{car.version}</span><Link className="text-link" href={detailUrl(car)}>Xem hồ sơ <Icon name="up" size={14}/></Link></div>
          </th>)}</tr></thead>
        <tbody>{specifications.map(spec => <tr key={spec.label}><th scope="row">{spec.label}</th>
          {cars.map(car => <td key={car.id}>{spec.value(car)}</td>)}</tr>)}</tbody>
      </table>
    </div>
    <p className="comparison-note">Giá tham khảo và thông số là dữ liệu mẫu. {cars.find(v => v.priceNote)?.priceNote}</p>
  </main>;
}
