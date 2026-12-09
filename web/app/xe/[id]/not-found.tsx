import Link from "next/link";
export default function NotFound() {
  return <main id="noi-dung" className="frame inner"><h1>Không tìm thấy hồ sơ</h1>
    <p className="intro">Danh mục hiện chưa có xe mang định danh này.</p>
    <Link className="primary" href="/danh-muc">Về danh mục xe</Link></main>;
}
