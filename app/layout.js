import "./globals.css";
import { ItemsProvider } from "../context/ItemsContext";
import Navbar from "../components/Navbar";

export const metadata = {
  title: "Lost and Found",
  description: "Post lost and found items with photos",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-gray-100 text-gray-900">
        <ItemsProvider>
          <Navbar />
          <main className="mx-auto max-w-5xl p-4">{children}</main>
        </ItemsProvider>
      </body>
    </html>
  );
}
