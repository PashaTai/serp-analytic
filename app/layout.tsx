import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SERP Analyzer MVP",
  description: "Инструмент для разметки ссылок из поисковой выдачи",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru">
      <body className="antialiased bg-gray-50">
        {children}
      </body>
    </html>
  );
}

