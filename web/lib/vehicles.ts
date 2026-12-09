export const groups = {
  sedan: "Sedan",
  suv: "SUV/Crossover",
  mpv: "MPV",
} as const;

export type Group = keyof typeof groups;
type Measurement = number | "unknown" | "na";
export type Vehicle = {
  id: string;
  make: string;
  model: string;
  version: string;
  year: number;
  group: Group;
  image: string;
  scene: string;
  price: readonly [number, number?];
  priceNote?: string;
  powertrain: string;
  power: Measurement;
  displacement: Measurement;
  battery: Measurement;
  seats: number;
  wheelbase: number;
};

// Fictional prototype values in VND, kW, cm³, kWh and mm.
export const vehicles: Vehicle[] = [
  { id: "mazda-3-premium-2025", make: "Mazda", model: "Mazda3", version: "1.5L Premium",
    year: 2025, group: "sedan", image: "mazda3", scene: "Sedan đỏ trên cung đường miền núi",
    price: [729000000, 739000000], priceNote: "Khoảng giá mẫu thay đổi theo màu sơn.",
    powertrain: "Xăng", power: 82, displacement: 1496, battery: "na", seats: 5, wheelbase: 2725 },
  { id: "mazda-cx5-signature-2025", make: "Mazda", model: "CX-5", version: "2.5L Signature Exclusive AWD",
    year: 2025, group: "suv", image: "cx5", scene: "SUV xám trên đường ven biển",
    price: [979000000], powertrain: "Xăng", power: 138, displacement: 2488, battery: "na", seats: 5, wheelbase: 2700 },
  { id: "kia-carnival-signature-2025", make: "Kia", model: "Carnival", version: "2.2D Signature 7 chỗ",
    year: 2025, group: "mpv", image: "carnival", scene: "MPV bạc bên công trình kiến trúc",
    price: [1589000000], powertrain: "Diesel", power: 148, displacement: 2151, battery: "na", seats: 7, wheelbase: 3090 },
  { id: "vinfast-vf8-plus-2025", make: "VinFast", model: "VF 8", version: "Plus",
    year: 2025, group: "suv", image: "vf8", scene: "SUV điện xanh trên đường rừng",
    price: [1199000000], powertrain: "Điện", power: 300, displacement: "na", battery: "unknown", seats: 5, wheelbase: 2950 },
];

export const vehicleById = (id: string) => vehicles.find(vehicle => vehicle.id === id);
export const nameOf = (v: Vehicle) => v.model.startsWith(v.make) ? v.model : `${v.make} ${v.model}`;
export const detailUrl = (v: Vehicle) => `/xe/${v.id}`;
export const compareUrl = (ids: string[]) => `/so-sanh?a=${ids[0]}&b=${ids[1]}`;
const number = new Intl.NumberFormat("vi-VN");
export function priceValue(v: Vehicle) {
  return v.price.map(value => number.format(value! / 1_000_000)).join("–");
}
function measure(value: Measurement, unit: string) {
  if (value === "unknown") return "Chưa có dữ liệu";
  if (value === "na") return "Không áp dụng";
  return `${number.format(value)} ${unit}`;
}
export const specifications: { label: string; value: (v: Vehicle) => string }[] = [
  { label: "Giá tham khảo", value: v => priceValue(v) + " triệu đồng" },
  { label: "Nhóm xe", value: v => groups[v.group] },
  { label: "Đời xe", value: v => String(v.year) },
  { label: "Số chỗ ngồi", value: v => measure(v.seats, "chỗ") },
  { label: "Loại động cơ", value: v => v.powertrain },
  { label: "Công suất", value: v => measure(v.power, "kW") },
  { label: "Dung tích động cơ", value: v => measure(v.displacement, "cm³") },
  { label: "Dung lượng pin", value: v => measure(v.battery, "kWh") },
  { label: "Chiều dài cơ sở", value: v => measure(v.wheelbase, "mm") },
];
