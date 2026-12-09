import Link from "next/link";
import { detailUrl, groups, nameOf, priceValue, type Vehicle } from "../lib/vehicles";
import { Icon } from "./icons";
import { ToggleVehicle } from "./selection";

export function Photo({ car, priority = false }: { car: Vehicle; priority?: boolean }) {
  return <img className="vehicle-photo" src={`/images/${car.image}.webp`} width="1200" height="800" fetchPriority={priority ? "high" : "auto"} loading={priority ? "eager" : "lazy"} alt={`Ảnh minh họa ${nameOf(car)}. ${car.scene}.`}/>;
}
export function Search({ value = "", group }: { value?: string; group?: string }) {
  return <form className="search" action="/danh-muc" role="search">
    <Icon name="search" size={19}/>
    <input type="search" name="q" aria-label="Tìm theo hãng hoặc tên xe" defaultValue={value} placeholder="Nhập hãng hoặc tên xe…"/>
    {group && <input type="hidden" name="nhom" value={group}/>}
    <button type="submit" aria-label="Tìm kiếm"><Icon name="arrow" size={20}/></button>
  </form>;
}
export function VehicleCard({ car, select = false }: { car: Vehicle; select?: boolean }) {
  return <article className="vehicle-card">
    <Link className="card-link" href={detailUrl(car)}>
      <div className="card-photo"><Photo car={car}/><span className="photo-tag">{groups[car.group]}</span></div>
      <div className="card-info">
        <div className="card-meta"><span>{car.make}</span><i/> {car.year}</div>
        <div className="card-title"><h3>{nameOf(car)}</h3><Icon name="up"/></div>
        <p>{car.version}</p>
      </div>
    </Link>
    {select && <div className="card-action"><span>{priceValue(car)} triệu đồng</span><ToggleVehicle car={car} compact/></div>}
  </article>;
}
