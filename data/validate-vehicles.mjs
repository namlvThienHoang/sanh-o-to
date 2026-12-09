import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";

const directory = new URL("./vehicles/", import.meta.url);
const files = readdirSync(directory).filter(file => file.endsWith(".json"));
const seenIds = new Set();
const units = {
  power: "kW",
  displacement: "cm3",
  battery: "kWh",
  seats: "seat",
  wheelbase: "mm",
};
const powerFactors = { hp: 0.745699872, PS: 0.73549875 };
const positiveInteger = value => Number.isSafeInteger(value) && value > 0;
const hasText = value => typeof value === "string" && value.trim().length > 0;

assert(files.length > 0, "Không tìm thấy hồ sơ JSON");

for (const file of files) {
  try {
    const car = JSON.parse(readFileSync(new URL(file, directory), "utf8"));
    validateVehicle(car, file);
  } catch (error) {
    throw new Error(`${file} — ${error.message}`, { cause: error });
  }
}
console.log(`Đã kiểm tra ${files.length} hồ sơ, ID, giá, thông số và tham chiếu nguồn hợp lệ.`);

function validateVehicle(car, file) {
  assert.match(car.id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
  assert(!seenIds.has(car.id), `ID trùng: ${car.id}`);
  assert.equal(file, `${car.id}.json`, "Tên file phải khớp ID");
  seenIds.add(car.id);
  assert.equal(car.market, "VN");
  assert(["sedan", "suv", "mpv"].includes(car.group), "Nhóm xe không hợp lệ");
  for (const key of ["make", "model", "version", "configuration"]) {
    assert(hasText(car[key]), key);
  }

  const checkSources = (ids, field) => {
    assert(Array.isArray(ids) && ids.length > 0, `${field} thiếu nguồn`);
    for (const id of ids) {
      assert(Object.hasOwn(car.sources, id), `${field} tham chiếu nguồn không tồn tại: ${id}`);
    }
  };

  for (const [id, source] of Object.entries(car.sources)) {
    assert(new URL(source.url).protocol === "https:", `Nguồn ${id} cần URL HTTPS`);
    assert(hasText(source.publisher) && hasText(source.scope), `Nguồn ${id} thiếu đơn vị hoặc phạm vi`);
    assert.match(source.checkedOn, /^\d{4}-\d{2}-\d{2}$/);
    assert.equal(new Date(source.checkedOn).toISOString().slice(0, 10), source.checkedOn);
  }
  checkSources(car.identitySourceIds, "identitySourceIds");

  const checkValue = (entry, field, statuses, validValue) => {
    assert(statuses.includes(entry.status), `${field} có trạng thái không hợp lệ`);
    checkSources(entry.sourceIds, field);
    if (entry.status === "verified") {
      assert(validValue(entry.value), `${field} có giá trị không hợp lệ`);
    } else {
      assert(!Object.hasOwn(entry, "value"), `${field} đang thiếu hoặc không áp dụng`);
    }
  };

  const yearStatuses = ["verified", "unknown"];
  checkValue(car.modelYear, "modelYear", yearStatuses, positiveInteger);
  if (car.productionYear) {
    checkValue(car.productionYear, "productionYear", yearStatuses, positiveInteger);
  }
  validatePrice(car.price, checkSources);
  if (car.price.status === "conflict") {
    assert(car.issues.some(issue => issue.field === "price" && issue.status === "pending"),
      "Thiếu ghi nhận xung đột giá đang chờ xác minh");
  }

  const specs = car.specifications;
  checkValue(specs.powertrain, "powertrain", ["verified"],
    value => ["gasoline", "diesel", "electric"].includes(value));
  for (const [field, unit] of Object.entries(units)) {
    const entry = specs[field];
    const statuses = ["verified", "unknown", "conflict"];
    const inapplicable = specs.powertrain.value === "electric" ? "displacement" : "battery";
    if (field === inapplicable) statuses.push("not_applicable");
    const validValue = field === "seats" ? positiveInteger : value => Number.isFinite(value) && value > 0;
    checkValue(entry, field, statuses, validValue);
    if (entry.status !== "not_applicable") {
      assert.equal(entry.unit, unit, `${field} sai đơn vị`);
    }
  }
  const power = specs.power;
  if (power.original) {
    const { value, unit } = power.original;
    assert(Number.isFinite(value) && value > 0 && Object.hasOwn(powerFactors, unit),
      "Thiếu công suất gốc hợp lệ");
    assert.equal(power.approximate, true);
    assert.equal(power.value, Math.round(value * powerFactors[unit] * 10) / 10);
  }

  checkSources(car.image.sourceIds, "image");
  if (car.image.rightsStatus !== "verified") {
    assert.equal(car.image.asset, null, "Ảnh cần có căn cứ sử dụng trước khi thêm vào hồ sơ");
  }
  for (const issue of car.issues) {
    assert(hasText(issue.field) && hasText(issue.note), "Thiếu mô tả mục cần đối chiếu");
    assert(["pending", "resolved"].includes(issue.status), "Trạng thái đối chiếu không hợp lệ");
    checkSources(issue.sourceIds, issue.field);
    for (const observation of issue.observedValues ?? []) {
      assert(Number.isFinite(observation.value) && hasText(observation.unit),
        `Giá trị quan sát thiếu số hoặc đơn vị: ${issue.field}`);
      checkSources(observation.sourceIds, issue.field);
    }
  }
}

function validatePrice(price, checkSources) {
  assert.equal(price.currency, "VND");
  assert(["verified", "unknown", "conflict"].includes(price.status), "Trạng thái giá không hợp lệ");
  checkSources(price.sourceIds, "price");
  if (price.status !== "verified") {
    assert(!Object.hasOwn(price, "min") && !Object.hasOwn(price, "max"), "Giá đang chờ xác minh");
    return;
  }
  assert(positiveInteger(price.min) && positiveInteger(price.max) && price.min <= price.max,
    "Giá phải là số nguyên dương VND, cận dưới không vượt cận trên");
  if (price.min < price.max) {
    assert.equal(price.rangeReason, "exterior_color", "Khoảng giá cần có lý do");
    assert(hasText(price.note), "Khoảng giá thiếu ghi chú màu");
  }
}
