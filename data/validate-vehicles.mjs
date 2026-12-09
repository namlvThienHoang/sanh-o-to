import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const defaultDirectory = fileURLToPath(new URL("./vehicles/", import.meta.url));
const units = {
  power: "kW",
  displacement: "cm3",
  battery: "kWh",
  seats: "seat",
  wheelbase: "mm",
};
const powerFactors = { hp: 0.745699872, PS: 0.73549875 };
const valueStatuses = ["verified", "unknown", "conflict"];
const positiveInteger = value => Number.isSafeInteger(value) && value > 0;
const positiveNumber = value => Number.isFinite(value) && value > 0;
const hasText = value => typeof value === "string" && value.trim().length > 0;

function readBatch(directory) {
  const files = readdirSync(directory, { withFileTypes: true })
    .filter(file => file.isFile() && file.name.toLowerCase().endsWith(".json"))
    .map(file => file.name).sort();
  assert(files.length > 0, "Không tìm thấy hồ sơ JSON");
  const seenIds = new Set();
  const utf8 = new TextDecoder("utf-8", { fatal: true });
  return files.map(file => {
    try {
      const car = JSON.parse(utf8.decode(readFileSync(join(directory, file))));
      validateVehicle(car, file, seenIds);
      return car;
    } catch (error) {
      throw new Error(`${file} — ${error.message}`, { cause: error });
    }
  });
}

function main() {
  const args = process.argv.slice(2);
  const emit = args[0] === "--emit";
  if (emit) args.shift();
  try {
    assert(args.length <= 1, "Cách dùng: node data/validate-vehicles.mjs [thư mục JSON]");
    const cars = readBatch(args[0] ?? defaultDirectory);
    console.log(emit ? JSON.stringify(cars)
      : `Đã kiểm tra ${cars.length} hồ sơ, ID, giá, thông số và tham chiếu nguồn hợp lệ.`);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}

function checkObject(value, field, required, optional = []) {
  assert(value && typeof value === "object" && !Array.isArray(value), `${field} phải là đối tượng`);
  for (const key of required) assert(Object.hasOwn(value, key), `${field}.${key} bắt buộc`);
  for (const key of Object.keys(value)) {
    assert(required.includes(key) || optional.includes(key), `${field}.${key} không được phép`);
  }
}

function isHttps(value) {
  return hasText(value) && /^https:\/\//i.test(value) && URL.parse(value)?.protocol === "https:";
}

function validateVehicle(car, file, seenIds) {
  checkObject(car, "hồ sơ", ["id", "market", "make", "model", "version", "group", "configuration", "identitySourceIds",
    "modelYear", "price", "specifications", "image", "sources", "issues"], ["productionYear"]);
  assert(typeof car.id === "string" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(car.id), "id sai cú pháp");
  assert(!seenIds.has(car.id), `ID trùng: ${car.id}`);
  assert.equal(file, `${car.id}.json`, "Tên file phải khớp ID");
  seenIds.add(car.id);
  assert.equal(car.market, "VN");
  assert(["sedan", "suv", "mpv", "hatchback", "pickup"].includes(car.group), "Nhóm xe không hợp lệ");
  for (const key of ["make", "model", "version", "configuration"]) {
    assert(hasText(car[key]), key);
  }

  const checkSources = (ids, field, allowEmpty = false) => {
    assert(Array.isArray(ids) && (allowEmpty || ids.length > 0), `${field}.sourceIds thiếu nguồn`);
    for (const id of ids) {
      assert(hasText(id) && Object.hasOwn(car.sources, id), `${field} tham chiếu nguồn không tồn tại: ${id}`);
    }
  };

  assert(car.sources && typeof car.sources === "object" && !Array.isArray(car.sources), "sources phải là đối tượng");
  for (const [id, source] of Object.entries(car.sources)) {
    checkObject(source, `sources.${id}`, ["publisher", "url", "checkedOn", "scope"]);
    assert(hasText(id) && isHttps(source.url), `Nguồn ${id} cần ID và URL HTTPS`);
    assert(hasText(source.publisher) && hasText(source.scope), `Nguồn ${id} thiếu đơn vị hoặc phạm vi`);
    const checked = new Date(typeof source.checkedOn === "string" ? source.checkedOn : NaN);
    assert(/^\d{4}-\d{2}-\d{2}$/.test(source.checkedOn) && Number.isFinite(checked.getTime())
      && checked.toISOString().slice(0, 10) === source.checkedOn, `sources.${id}.checkedOn sai ngày ISO`);
  }
  checkSources(car.identitySourceIds, "identitySourceIds");

  assert(Array.isArray(car.issues), "issues phải là mảng");
  for (const issue of car.issues) {
    checkObject(issue, "issues", ["field", "status", "note", "sourceIds"], ["observedValues"]);
    assert(hasText(issue.field) && hasText(issue.note), "issues thiếu tên trường hoặc ghi chú");
    const field = `issues.${issue.field}`;
    assert(["pending", "resolved"].includes(issue.status), `${field} có trạng thái không hợp lệ`);
    checkSources(issue.sourceIds, field);
    if (Object.hasOwn(issue, "observedValues")) {
      assert(Array.isArray(issue.observedValues), `${field}.observedValues phải là mảng`);
      for (const observation of issue.observedValues) {
        checkObject(observation, `${field}.observedValues`, ["value", "unit", "sourceIds"]);
        assert(Number.isFinite(observation.value) && hasText(observation.unit), `${field} thiếu số hoặc đơn vị quan sát`);
        if (issue.field === "price") {
          assert(positiveInteger(observation.value) && observation.unit === "VND", `${field} cần giá nguyên dương VND`);
        }
        checkSources(observation.sourceIds, `${field}.observedValues`);
      }
    }
  }
  const checkConflict = field => {
    assert(car.issues.some(issue => issue.field === field && issue.status === "pending"
      && (field === "specifications.powertrain" || new Set(issue.observedValues?.map(observation => observation.value)).size >= 2)),
    `${field} cần mục pending ghi các quan sát xung đột`);
  };

  const checkValue = (entry, field, statuses, validValue, unit, extras = []) => {
    checkObject(entry, field, ["status", "sourceIds"], ["value", "note", ...(unit ? ["unit"] : []), ...extras]);
    assert(statuses.includes(entry.status), `${field} có trạng thái không hợp lệ`);
    checkSources(entry.sourceIds, field, entry.status === "unknown");
    if (Object.hasOwn(entry, "note")) assert(typeof entry.note === "string", `${field}.note phải là chuỗi`);
    if (entry.status === "verified") {
      assert(validValue(entry.value), `${field} có giá trị không hợp lệ`);
    } else {
      assert(!Object.hasOwn(entry, "value"), `${field} đang thiếu hoặc không áp dụng`);
      for (const extra of extras) assert(!Object.hasOwn(entry, extra), `${field}.${extra} cần giá trị verified`);
    }
    if (unit && entry.status !== "not_applicable") assert.equal(entry.unit, unit, `${field} sai đơn vị`);
    else assert(!Object.hasOwn(entry, "unit"), `${field} phải bỏ đơn vị`);
    if (entry.status === "conflict") checkConflict(field);
  };

  checkValue(car.modelYear, "modelYear", valueStatuses, positiveInteger);
  if (Object.hasOwn(car, "productionYear")) {
    checkValue(car.productionYear, "productionYear", valueStatuses, positiveInteger);
  }
  validatePrice(car.price, checkSources);
  if (car.price.status === "conflict") checkConflict("price");

  const specs = car.specifications;
  const extraUnits = { torque: "Nm", range: "km" };
  const textSpecs = ["transmission", "drivetrain", "dimensions"];
  checkObject(specs, "specifications", ["powertrain", ...Object.keys(units)], [...Object.keys(extraUnits), ...textSpecs]);
  checkValue(specs.powertrain, "specifications.powertrain", valueStatuses,
    value => ["gasoline", "diesel", "electric", "hybrid"].includes(value));
  const inapplicable = specs.powertrain.value === "electric" ? "displacement"
    : ["gasoline", "diesel"].includes(specs.powertrain.value) ? "battery" : undefined;
  for (const [field, unit] of Object.entries(units)) {
    const statuses = field === inapplicable && field === "displacement" ? ["not_applicable"]
      : field === inapplicable || (!inapplicable && ["battery", "displacement"].includes(field))
        ? [...valueStatuses, "not_applicable"] : valueStatuses;
    const validValue = ["power", "battery"].includes(field) ? positiveNumber : positiveInteger;
    const extras = field === "power" ? ["original", "approximate"] : field === "battery" ? ["basis"] : [];
    checkValue(specs[field], `specifications.${field}`, statuses, validValue, unit, extras);
  }
  const power = specs.power;
  if (Object.hasOwn(power, "original") || Object.hasOwn(power, "approximate")) {
    checkObject(power.original, "specifications.power.original", ["value", "unit"]);
    const { value, unit } = power.original;
    assert(positiveNumber(value) && typeof unit === "string" && Object.hasOwn(powerFactors, unit),
      "specifications.power.original sai công suất gốc");
    assert.equal(power.approximate, true, "specifications.power.approximate phải là true khi quy đổi");
    assert.equal(power.value, Math.round(value * powerFactors[unit] * 10) / 10, "specifications.power sai quy đổi");
  }
  if (Object.hasOwn(specs.battery, "basis")) {
    assert(["usable", "gross"].includes(specs.battery.basis), "specifications.battery.basis không hợp lệ");
  }
  for (const [field, unit] of Object.entries(extraUnits)) {
    if (!Object.hasOwn(specs, field)) continue;
    const extras = field === "range" ? ["cycle"] : [];
    checkValue(specs[field], `specifications.${field}`, valueStatuses, positiveNumber, unit, extras);
    if (Object.hasOwn(specs[field], "cycle")) assert(hasText(specs[field].cycle), "specifications.range.cycle thiếu chuẩn đo");
  }
  for (const field of textSpecs) {
    if (Object.hasOwn(specs, field)) checkValue(specs[field], `specifications.${field}`, valueStatuses, hasText);
  }

  const image = car.image;
  checkObject(image, "image", ["asset", "rightsStatus", "sourceIds", "note"]);
  assert(["verified", "unverified"].includes(image.rightsStatus), "image.rightsStatus không hợp lệ");
  assert(typeof image.note === "string", "image.note phải là chuỗi");
  const isGenerated = image.asset?.kind === "ai";
  checkSources(image.sourceIds, "image", image.rightsStatus === "unverified" || isGenerated);
  if (image.asset !== null) {
    assert.equal(image.rightsStatus, "verified", "Ảnh cần có căn cứ sử dụng trước khi thêm vào hồ sơ");
    checkObject(image.asset, "image.asset", ["url", "alt"], ["kind", "width", "height", "thumbnail"]);
    assert((isHttps(image.asset.url) || (hasText(image.asset.url) && /^\/(?![\\/])/.test(image.asset.url)))
      && hasText(image.asset.alt), "image.asset thiếu URL HTTPS, đường dẫn gốc hoặc alt");
    if (Object.hasOwn(image.asset, "kind")) assert(isGenerated, "image.asset.kind không hợp lệ");
    if (isGenerated || Object.hasOwn(image.asset, "width") || Object.hasOwn(image.asset, "height")) {
      assert(positiveInteger(image.asset.width) && positiveInteger(image.asset.height), "image.asset thiếu kích thước hợp lệ");
    }
    if (isGenerated) {
      assert.equal(image.asset.url, `/images/vehicles/${car.id}.webp`, "Đường dẫn ảnh AI phải theo ID");
    }
    if (Object.hasOwn(image.asset, "thumbnail")) {
      assert.equal(image.asset.thumbnail, `/images/vehicles/${car.id}-480.webp`, "Đường dẫn ảnh danh mục phải theo ID");
    }
  }
}

function validatePrice(price, checkSources) {
  checkObject(price, "price", ["status", "currency", "sourceIds"], ["min", "max", "rangeReason", "note"]);
  assert.equal(price.currency, "VND", "price.currency phải là VND");
  assert(valueStatuses.includes(price.status), "price.status không hợp lệ");
  checkSources(price.sourceIds, "price", price.status === "unknown");
  if (Object.hasOwn(price, "note")) assert(typeof price.note === "string", "price.note phải là chuỗi");
  if (price.status === "conflict") assert(hasText(price.note), "price.note thiếu ghi chú xung đột");
  if (price.status !== "verified") {
    assert(!["min", "max", "rangeReason"].some(key => Object.hasOwn(price, key)),
      "price phải bỏ cận và lý do khi chờ xác minh");
    return;
  }
  assert(positiveInteger(price.min) && positiveInteger(price.max) && price.min <= price.max,
    "Giá phải là số nguyên dương VND, cận dưới không vượt cận trên");
  if (price.min < price.max) {
    assert.equal(price.rangeReason, "exterior_color", "Khoảng giá cần có lý do");
    assert(hasText(price.note), "Khoảng giá thiếu ghi chú màu");
  } else {
    assert(!Object.hasOwn(price, "rangeReason"), "Giá đơn phải bỏ price.rangeReason");
  }
}

main();
