import "./globals.css";

export const metadata = {
  title: "Lost and Found",
  description: "Post lost and found items with photos",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
