import Link from "next/link";
import { notFound } from "next/navigation";
import { groups, nameOf, priceValue, specifications, vehicleById, vehicles } from "../../../lib/vehicles";
import { Photo } from "../../../components/vehicle-ui";
import { Icon } from "../../../components/icons";
import { SelectionBar, ToggleVehicle } from "../../../components/selection";

type Props = { params: Promise<{ id: string }> };
export const generateStaticParams = () => vehicles.map(({ id }) => ({ id }));
export async function generateMetadata({ params }: Props) {
  const car = vehicleById((await params).id);
  return { title: car ? nameOf(car) + " · Sảnh Ô tô" : "Hồ sơ xe · Sảnh Ô tô" };
}
export default async function Detail({ params }: Props) {
  const car = vehicleById((await params).id);
  if (!car) notFound();
  return <main id="noi-dung" className="frame inner">
    <Link className="back" href="/danh-muc"><Icon name="left" size={15}/> Danh mục xe</Link>
    <div className="detail-hero"><div className="detail-photo"><Photo car={car} priority/></div>
      <section><div className="eyebrow">{car.make} · {groups[car.group]}</div><h1>{nameOf(car)}</h1>
        <p className="version">{car.version} · Đời {car.year}</p>
        <div className="price"><span>Giá tham khảo</span><strong>{priceValue(car)} <small>triệu đồng</small></strong>{car.priceNote && <p>{car.priceNote}</p>}</div>
        <ToggleVehicle car={car}/>
      </section></div>
    <SelectionBar/>
    <section className="detail-specs"><h2>Thông số xe</h2>
      <dl>{specifications.slice(1).map(spec => <div key={spec.label}><dt>{spec.label}</dt><dd>{spec.value(car)}</dd></div>)}</dl>
    </section>
    <section className="sources"><h2>Nguồn thông tin</h2><p>Giá và thông số là dữ liệu mẫu do Sảnh Ô tô biên soạn cho prototype. Ảnh minh họa được tạo bằng AI và có thể khác phiên bản thực tế.</p></section>
  </main>;
}
