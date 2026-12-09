import Link from "next/link";
import { notFound } from "next/navigation";
import { detail } from "../../../lib/api";
import { detailUrl, groups, nameOf, priceValue, specificationRows, yearValue, type Vehicle } from "../../../lib/vehicles";
import { choiceOf, Photo } from "../../../components/vehicle-ui";
import { LegacyNotice, LoadError } from "../../../components/api-states";
import { Icon } from "../../../components/icons";
import { SelectionBar, ToggleVehicle } from "../../../components/selection";

type Props = { params: Promise<{ id: string }> };
export async function generateMetadata({ params }: Props) {
  const result = await detail((await params).id);
  return { title: (result?.status === "found" ? nameOf(result.vehicle) : "Hồ sơ xe") + " · Sảnh Ô tô" };
}

function References({ ids, sources }: { ids: string[]; sources: Vehicle["sources"] }) {
  return <sup className="refs">{Object.keys(sources).filter(id => ids.includes(id)).map(id => <a key={id} href={"#nguon-" + id}
    aria-label={"Nguồn " + sources[id].publisher + ". " + sources[id].scope}>[{Object.keys(sources).indexOf(id) + 1}]</a>)}</sup>;
}

export default async function DetailPage({ params }: Props) {
  const { id } = await params;
  const result = await detail(id);
  if (result?.status === "not_found") notFound();
  const back = <Link className="back" href="/danh-muc"><Icon name="left" size={15}/> Danh mục xe</Link>;
  if (!result || result.status === "legacy") return <main id="noi-dung" className="frame inner">{back}
    {result ? <><h1>Hồ sơ từ bản mẫu</h1><LegacyNotice slot={result}/></> : <LoadError href={detailUrl({ id })}/>}
  </main>;
  const car = result.vehicle;
  const refs = (ids: string[]) => <References sources={car.sources} ids={ids}/>;
  return <main id="noi-dung" className="frame inner">
    {back}
    <div className="detail-hero"><figure><div className="detail-photo"><Photo car={car} priority/></div>{!car.image && <figcaption>{car.imageEvidence.note} {refs(car.imageEvidence.sourceIds)}</figcaption>}</figure>
      <section><div className="eyebrow">{car.make} · {groups[car.group]}</div><h1>{nameOf(car)}</h1>
        <p className="version">{car.version}{car.modelYear.status === "verified" && <> · Đời xe {car.modelYear.value}</>}</p>
        <p className="configuration">{car.configuration} {refs(car.identitySourceIds)}</p>
        <div className="price" id="gia"><span>Giá tham khảo</span><strong>{priceValue(car)} {refs(car.price.sourceIds)}</strong>{car.price.note && <p>{car.price.note}</p>}</div>
        <ToggleVehicle car={choiceOf(car)}/>
      </section></div>
    <SelectionBar/>
    <section className="detail-specs"><h2>Thông số xe</h2>
      <dl>{specificationRows(car).slice(1).map(spec => <div key={spec.label} id={spec.key}><dt>{spec.label}</dt>
        <dd>{spec.value} {refs(spec.ids)}{spec.note && <small>{spec.note}</small>}</dd></div>)}
        <div><dt>Năm sản xuất</dt><dd>{yearValue(car.productionYear)} {refs(car.productionYear?.sourceIds ?? [])}
          {car.productionYear && <small>{car.productionYear.note || [...new Set(car.productionYear.sourceIds.map(id => car.sources[id].publisher))].join(" · ")}</small>}</dd></div>
      </dl>
    </section>
    <section className="sources"><h2>Nguồn thông tin</h2>
      <ol>{Object.entries(car.sources).map(([id, source]) => <li id={"nguon-" + id} key={id}>
        <a href={source.url}>{source.publisher} <Icon name="up" size={13}/></a>
        <p>{source.scope}</p><small>Kiểm tra ngày {source.checkedOn.split("-").reverse().join("/")}</small>
      </li>)}</ol>
    </section>
  </main>;
}
