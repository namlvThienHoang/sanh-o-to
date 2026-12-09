import Link from "next/link";
import { comparison, type Slot } from "../../lib/api";
import { compareUrl, detailUrl, groups, nameOf, specificationRows } from "../../lib/vehicles";
import { OpenPair } from "../../components/selection";
import { Icon } from "../../components/icons";
import { choiceOf, Photo } from "../../components/vehicle-ui";
import { LegacyNotice, LoadError } from "../../components/api-states";

export const metadata = { title: "So sánh xe · Sảnh Ô tô" };
const invalidReasons = {
  missing_parameter: "Đường dẫn thiếu một hoặc cả hai vị trí xe.",
  repeated_parameter: "Một vị trí xe xuất hiện nhiều lần trong đường dẫn.",
  invalid_id: "Định danh xe trống hoặc sai định dạng.",
  duplicate_id: "Hai hồ sơ trong đường dẫn bị trùng.",
};
function candidate(slot: Slot) {
  if (slot.status === "found") return slot.vehicle;
  return slot.status === "legacy" ? slot.replacement : null;
}
function ReviewSlot({ slot, position }: { slot: Slot; position: string }) {
  return <section className="review-slot"><h2>Xe {position}</h2>
    {slot.status === "found" ? <Link className="text-link" href={detailUrl(slot.vehicle)}>{nameOf(slot.vehicle)} {slot.vehicle.version} →</Link> :
      slot.status === "legacy" ? <LegacyNotice slot={slot}/> : <p>Không tìm thấy hồ sơ “{slot.requestedId}”.</p>}
  </section>;
}

export default async function Compare({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const query = new URLSearchParams();
  for (const key of ["a", "b"]) {
    const values = params[key];
    if (values !== undefined) for (const value of [values].flat()) query.append(key, value);
  }
  const pair = await comparison(query);
  if (!pair) return <main id="noi-dung" className="frame inner"><h1>So sánh xe</h1><LoadError href={"/so-sanh?" + query}/></main>;
  if (pair.status === "invalid_pair") return <main id="noi-dung" className="frame inner">
    <div className="eyebrow">So sánh xe</div><h1>Cặp xe chưa hợp lệ</h1>
    <p className="intro">{invalidReasons[pair.reason]} Hãy chọn hai xe khác nhau trong danh mục.</p>
    <Link className="primary" href="/danh-muc">Về danh mục xe <Icon name="arrow"/></Link>
  </main>;
  if (pair.status !== "ready") {
    const a = candidate(pair.a), b = candidate(pair.b);
    const duplicate = a && b && a.id === b.id;
    return <main id="noi-dung" className="frame inner"><div className="eyebrow">So sánh xe</div>
      <h1>{pair.status === "unavailable" ? "Cặp xe chưa đầy đủ" : "Xem lại cặp xe"}</h1>
      <div className="review-slots"><ReviewSlot position="A" slot={pair.a}/><ReviewSlot position="B" slot={pair.b}/></div>
      {duplicate && <p className="intro">Hai vị trí cùng dẫn tới một hồ sơ. Hãy chọn một xe khác trong danh mục.</p>}
      <div className="review-actions">{a && b && (duplicate ? <button className="primary" disabled>Mở cặp thay thế</button> :
        <Link className="primary" href={compareUrl([a.id, b.id])}>Mở cặp thay thế <Icon name="arrow"/></Link>)}
        <Link className="text-link" href="/danh-muc">Về danh mục xe</Link></div>
    </main>;
  }
  const cars = [pair.a.vehicle, pair.b.vehicle];
  const rows = cars.map(specificationRows);
  return <main id="noi-dung" className="frame inner comparison">
    <OpenPair first={choiceOf(cars[0])} second={choiceOf(cars[1])}/>
    <div className="eyebrow">Đối chiếu hồ sơ</div>
    <div className="section-heading"><h1>So sánh xe</h1><Link className="text-link" href="/danh-muc#lua-chon"><Icon name="compare"/> Đổi xe</Link></div>
    <div className="table-scroll" role="region" aria-label="Bảng so sánh hai xe" tabIndex={0}>
      <table><caption className="sr-only">Đối chiếu {cars.map(nameOf).join(" và ")}</caption>
        <colgroup><col className="criterion"/><col/><col/></colgroup><thead><tr>
          <th scope="col" className="axis"><span className="axis-icon"><Icon name="compare" size={24}/></span>Tiêu chí</th>
          {cars.map(car => <th scope="col" key={car.id} className="car-head">
            <div className="compare-photo"><Photo car={car} priority/></div>
            <div className="car-heading"><span className="kicker">{groups[car.group]}</span><strong>{nameOf(car)}</strong>
            <span className="trim">{car.version}</span><Link className="text-link" href={detailUrl(car)}>Xem hồ sơ <Icon name="up" size={14}/></Link></div>
          </th>)}</tr></thead>
        <tbody>{rows[0].map(({ key, label }, index) => <tr key={label}><th scope="row">{label}</th>
          {cars.map((car, col) => {
            const row = rows[col][index];
            return <td key={car.id}>{row.ids.length > 0 ?
              <Link className="value-source" prefetch={false} href={detailUrl(car) + "#" + key}
                aria-label={`${row.value}. Xem nguồn cho ${label.toLowerCase()} của ${nameOf(car)}`}>{row.value}</Link> :
              row.value}
              {row.note && <small className="compare-value-note">{row.note}</small>}
            </td>;
          })}</tr>)}</tbody>
      </table>
    </div>
    <p className="comparison-note">Chọn giá trị có gạch chân để xem nguồn trong hồ sơ xe.</p>
  </main>;
}
