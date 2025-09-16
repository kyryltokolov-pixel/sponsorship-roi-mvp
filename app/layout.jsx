import "./globals.css";

export const metadata = {
  title: "Sponsorship ROI Intelligence - MVP",
  description: "Next.js MVP",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
