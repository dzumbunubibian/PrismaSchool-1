import type { Metadata } from "next";
import "./global.css";
import Nav from "./components/Nav";

export const metadata: Metadata = {
  title: "bibian-school-management",
  description: "Students and teachers management",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <Nav />
        {children}
      </body>
    </html>
  );
}