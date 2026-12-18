import Link from "next/link";

export default function NotFound() {
  return (
    <main className="wrap py-24">
      <h1 className="h-display">This piece is missing</h1>
      <p className="lead mt-5">We couldn&apos;t find that page. It may have moved.</p>
      <Link href="/" className="btn mt-8">Go to the home page</Link>
    </main>
  );
}
