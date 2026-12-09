import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { Header } from "../components/selection";
import { Mark } from "../components/icons";

export const metadata: Metadata = {
  title: "Sảnh Ô tô",
  description: "Khám phá các mẫu ô tô phổ biến tại Việt Nam.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="vi">
      <body>
        <a className="skip" href="#noi-dung">Đến nội dung chính</a>
        <Header/>
        {children}
        <footer className="frame site-footer"><span className="footer-brand"><Mark/> Sảnh Ô tô</span><span>Hồ sơ xe · Thị trường Việt Nam</span></footer>
      </body>
    </html>
  );
}
