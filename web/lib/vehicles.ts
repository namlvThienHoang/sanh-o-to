export const groups = { sedan: "Sedan", suv: "SUV/Crossover", mpv: "MPV", hatchback: "Hatchback", pickup: "Bán tải" } as const;
export type Group = keyof typeof groups;
type Status = "verified" | "unknown" | "not_applicable" | "conflict";
type Evidence = { sourceIds: string[]; note?: string };
type Fact<T> = Evidence & (
  | { status: "verified"; value: T }
  | { status: Exclude<Status, "verified"> }
);
type Price = Evidence & (
  | { status: "verified"; min: number; max: number; rangeReason?: "exterior_color" }
  | { status: "unknown" | "conflict" }
);
type Source = { publisher: string; url: string; checkedOn: string; scope: string };
export type Vehicle = {
  id: string; market: "VN"; make: string; model: string; version: string; group: Group;
  modelYear: Fact<number>; price: Price;
  image: { url: string; alt: string; kind?: "ai"; width?: number; height?: number; thumbnail?: string } | null;
  sources: Record<string, Source>;
};
type Measurement = Fact<number> & {
  unit?: "kW" | "cm3" | "kWh" | "seat" | "mm" | "Nm" | "km";
  cycle?: string;
  approximate?: true; original?: { value: number; unit: "PS" | "hp" }; basis?: "usable" | "gross";
};
export type Comparable = Vehicle & {
  specifications: Record<"power" | "displacement" | "battery" | "seats" | "wheelbase", Measurement>
    & { powertrain: Fact<"gasoline" | "diesel" | "electric" | "hybrid"> }
    & Partial<Record<"torque" | "range", Measurement> & Record<"transmission" | "drivetrain" | "dimensions", Fact<string>>>;
};
export type Detail = Comparable & {
  configuration: string; identitySourceIds: string[]; productionYear: Fact<number> | null;
  imageEvidence: Evidence & { rightsStatus: "verified" | "unverified" };
};

export type CoverVehicle = Pick<Vehicle, "id" | "make" | "model" | "version" | "group" | "modelYear" | "image">;

export const nameOf = (v: Pick<Vehicle, "make" | "model">) => v.model.startsWith(v.make) ? v.model : `${v.make} ${v.model}`;
export const detailUrl = (v: Pick<Vehicle, "id">) => `/xe/${encodeURIComponent(v.id)}`;
export const compareUrl = (ids: string[]) => "/so-sanh?" + new URLSearchParams({ a: ids[0], b: ids[1] });
export const legacyNames: Record<string, string> = {
  "mazda-3-premium-2025": "Mazda3 1.5L Premium 2025",
  "mazda-cx5-signature-2025": "Mazda CX-5 2.5L Signature Exclusive AWD 2025",
  "kia-carnival-signature-2025": "Kia Carnival 2.2D Signature 7 chỗ 2025",
  "vinfast-vf8-plus-2025": "VinFast VF 8 Plus 2025",
};

const number = new Intl.NumberFormat("vi-VN");
const states = { unknown: "Chưa có dữ liệu", not_applicable: "Không áp dụng", conflict: "Chờ xác minh" };
export function yearValue(year: Fact<number> | null) {
  return year?.status === "verified" ? String(year.value) : states[year?.status ?? "unknown"];
}
export function priceValue({ price }: Vehicle) {
  if (price.status !== "verified") return states[price.status];
  const min = number.format(price.min / 1_000_000);
  return price.min === price.max ? min + " triệu đồng" :
    min + "–" + number.format(price.max / 1_000_000) + " triệu đồng theo màu";
}
const units = { kW: "kW", cm3: "cm³", kWh: "kWh", seat: "chỗ", mm: "mm", Nm: "Nm", km: "km" };
function measure(m?: Measurement) {
  if (!m) return states.unknown;
  if (m.status !== "verified") return states[m.status];
  const basis = m.basis === "usable" ? " khả dụng" : m.basis === "gross" ? " tổng" : "";
  const original = m.original ? ` (${number.format(m.original.value)} ${m.original.unit})` : "";
  const cycle = m.cycle ? ` (${m.cycle})` : "";
  return (m.approximate ? "≈ " : "") + number.format(m.value) + " " + (m.unit ? units[m.unit] : "") + basis + original + cycle;
}
const engines = { gasoline: "Xăng", diesel: "Diesel", electric: "Điện", hybrid: "Hybrid" };
function specificationText(fact?: Fact<string>) {
  return fact?.status === "verified" ? fact.value : states[fact?.status ?? "unknown"];
}
export function specificationRows(car: Comparable) {
  const s = car.specifications;
  return [
    { key: "gia", label: "Giá tham khảo", value: priceValue(car), ids: car.price.sourceIds },
    { key: "nhom", label: "Nhóm xe", value: groups[car.group], ids: [] },
    { key: "doi-xe", label: "Đời xe", value: yearValue(car.modelYear), ids: car.modelYear.sourceIds },
    { key: "so-cho", label: "Số chỗ ngồi", value: measure(s.seats), ids: s.seats.sourceIds },
    { key: "dong-co", label: "Loại động cơ", value: s.powertrain.status === "verified" ? engines[s.powertrain.value] : states[s.powertrain.status], ids: s.powertrain.sourceIds },
    { key: "cong-suat", label: "Công suất", value: measure(s.power), ids: s.power.sourceIds, note: s.power.note },
    { key: "mo-men-xoan", label: "Mô-men xoắn", value: measure(s.torque), ids: s.torque?.sourceIds ?? [], note: s.torque?.note },
    { key: "hop-so", label: "Hộp số", value: specificationText(s.transmission), ids: s.transmission?.sourceIds ?? [] },
    { key: "dan-dong", label: "Dẫn động", value: specificationText(s.drivetrain), ids: s.drivetrain?.sourceIds ?? [] },
    { key: "dung-tich", label: "Dung tích động cơ", value: measure(s.displacement), ids: s.displacement.sourceIds },
    { key: "pin", label: "Dung lượng pin", value: measure(s.battery), ids: s.battery.sourceIds },
    { key: "tam-hoat-dong", label: "Tầm hoạt động điện", value: s.powertrain.status === "verified" && ["gasoline", "diesel", "hybrid"].includes(s.powertrain.value) && !s.range ? states.not_applicable : measure(s.range), ids: s.range?.sourceIds ?? [] },
    { key: "kich-thuoc", label: "Dài × rộng × cao", value: specificationText(s.dimensions), ids: s.dimensions?.sourceIds ?? [] },
    { key: "chieu-dai-co-so", label: "Chiều dài cơ sở", value: measure(s.wheelbase), ids: s.wheelbase.sourceIds },
  ];
}
