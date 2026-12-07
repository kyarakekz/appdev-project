import "./globals.css";

export const metadata = {
  title: "MTCAO Bulan Tourism Portal",
  description:
    "Explore attractions, register visits, and browse community services in Bulan, Sorsogon.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}