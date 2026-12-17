import Link from "next/link";

export default function Navbar() {
  return (
    <nav className="flex flex-wrap items-center justify-between gap-2 bg-blue-700 p-4 text-white">
      <Link href="/" className="text-xl font-bold">Lost and Found</Link>
      <div className="flex gap-4">
        <Link href="/">Home</Link>
        <Link href="/post">Post an item</Link>
      </div>
    </nav>
  );
}
