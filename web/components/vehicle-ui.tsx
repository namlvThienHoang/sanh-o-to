import Link from "next/link";
import { detailUrl, groups, nameOf, priceValue, type Vehicle, type CoverVehicle } from "../lib/vehicles";
import { Icon } from "./icons";
import { ToggleVehicle } from "./selection";

export const choiceOf = (car: Vehicle) => ({ id: car.id, label: nameOf(car) + " " + car.version });

export function Photo({ car, priority = false, thumbnail = false }: {
  car: Pick<CoverVehicle, "image" | "group" | "model">; priority?: boolean; thumbnail?: boolean;
}) {
  if (!car.image) return <div className={`vehicle-photo photo-empty tone-${car.group}`}>
    <span className="specimen" aria-hidden="true">{car.model}</span>
    <span className="photo-status">Chưa có ảnh</span>
  </div>;
  const { image } = car;
  return <>
    <img className={image.kind === "ai" ? "vehicle-photo photo-ai" : "vehicle-photo"} src={image.url}
      srcSet={thumbnail && image.thumbnail && image.width ? `${image.thumbnail} 480w, ${image.url} ${image.width}w` : undefined}
      sizes={thumbnail && image.thumbnail ? "(max-width: 680px) 95vw, (max-width: 1050px) 48vw, 400px" : undefined}
      width={image.width ?? 1200} height={image.height ?? 800}
      fetchPriority={priority ? "high" : "auto"} loading={priority ? "eager" : "lazy"} alt={image.alt}/>
    {image.kind === "ai" && <span className="photo-ai-label">Ảnh minh họa AI</span>}
  </>;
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
      <div className="card-photo"><Photo car={car} thumbnail/><span className="photo-tag">{groups[car.group]}</span></div>
      <div className="card-info">
        <div className="card-meta"><span>{car.make}</span>{car.modelYear.status === "verified" && <><i/> Đời {car.modelYear.value}</>}</div>
        <div className="card-title"><h3>{nameOf(car)}</h3><Icon name="up"/></div>
        <p>{car.version}</p>
      </div>
    </Link>
    {select && <div className="card-action"><span>{priceValue(car)}</span><ToggleVehicle car={choiceOf(car)} compact/></div>}
  </article>;
}
