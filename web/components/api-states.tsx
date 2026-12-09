import Link from "next/link";
import type { Legacy } from "../lib/api";
import { detailUrl, legacyNames, nameOf } from "../lib/vehicles";

export function LoadError({ href }: { href: string }) {
  return <section className="empty" aria-label="Lỗi tải dữ liệu">
    <h2>Chưa tải được dữ liệu</h2><p>Không thể đọc dữ liệu từ API. Vui lòng thử lại.</p>
    <a className="primary" href={href}>Thử lại</a>
  </section>;
}

export function LegacyNotice({ slot }: { slot: Legacy }) {
  const car = slot.replacement;
  return <div className="legacy-notice">
    <p>Đường dẫn mẫu dùng cho {legacyNames[slot.requestedId] ?? slot.requestedId}.</p>
    <p>{slot.reason === "configuration_changed" ? "Hồ sơ hiện hành dùng cấu hình khác." : "Đời xe 2025 của phiên bản mẫu chưa được xác minh."}</p>
    {car ? <Link className="text-link" href={detailUrl(car)}>Xem {nameOf(car)} {car.version} →</Link> :
      <p>Hồ sơ gợi ý hiện chưa có trong danh mục.</p>}
  </div>;
}
