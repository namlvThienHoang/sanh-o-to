"use client";
import Link from "next/link";
import { useState } from "react";
import { vehicles, groups, nameOf, detailUrl } from "../lib/vehicles";
import { Icon } from "./icons";
import { Photo } from "./vehicle-ui";

export function Cover() {
  const [index, setIndex] = useState(0);
  const car = vehicles[index];
  function turn(delta: number) { setIndex(i => (i + delta + vehicles.length) % vehicles.length); }
  return <section className="cover" aria-label="Hồ sơ ảnh">
    <Photo car={car} priority/>
    <div className="cover-shade"/>
    <div className="cover-caption" aria-live="polite">
      <span className="kicker">{groups[car.group]} <span> / </span> {car.year}</span>
      <Link href={detailUrl(car)}>{nameOf(car)} <Icon name="up" size={23}/></Link>
      <p>{car.version}</p>
    </div>
    <div className="cover-controls">
      <span>{String(index + 1).padStart(2, "0")} <i>/</i> {String(vehicles.length).padStart(2, "0")}</span>
      <button onClick={() => turn(-1)} aria-label="Ảnh trước"><Icon name="left" size={17}/></button>
      <button onClick={() => turn(1)} aria-label="Ảnh tiếp theo"><Icon name="right" size={17}/></button>
    </div>
  </section>;
}
