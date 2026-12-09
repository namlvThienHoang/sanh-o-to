import Link from "next/link";
import { Cover } from "../components/cover";
import { Icon } from "../components/icons";
import { Search, VehicleCard } from "../components/vehicle-ui";
import { LoadError } from "../components/api-states";
import { catalog } from "../lib/api";
import { groups } from "../lib/vehicles";

export const dynamic = "force-dynamic";
export default async function Home() {
  const result = await catalog();
  const vehicles = result?.items ?? [];
  return <main id="noi-dung" className="frame home">
    <div className="hero">
      <section className="hero-copy">
        <div className="eyebrow">Cẩm nang ô tô Việt Nam</div>
        <h1>Khám phá<br/><em>thế giới xe.</em></h1>
        <p className="intro">Tra cứu hồ sơ, khám phá phiên bản và so sánh những mẫu xe bạn quan tâm.</p>
        <Search/>
        <div className="quick-groups">{Object.entries(groups).map(([key, label]) =>
          <Link key={key} href={`/danh-muc?nhom=${key}`}>{label}<Icon name="up" size={13}/></Link>)}</div>
      </section>
      {!result ? <LoadError href="/"/> : vehicles.length ? <Cover vehicles={vehicles.map(({ id, make, model, version, group, modelYear, image }) => ({ id, make, model, version, group, modelYear, image }))}/> :
        <div className="empty"><h2>Danh mục chưa có hồ sơ</h2></div>}
    </div>
    {vehicles.length > 1 && <section className="featured">
      <div className="section-heading"><h2>Hồ sơ nổi bật</h2><Link className="text-link" href="/danh-muc">Xem danh mục <Icon name="arrow"/></Link></div>
      <div className="card-grid">{vehicles.slice(1, 4).map(car => <VehicleCard car={car} key={car.id}/>)}</div>
    </section>}
  </main>;
}
