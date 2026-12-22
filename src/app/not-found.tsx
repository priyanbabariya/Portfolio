import Link from "next/link";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main className="reading">
      <h1 className="title">Page not found</h1>
      <p className="mb-8 mt-4">This address doesn&apos;t lead anywhere on the site.</p>
      <Link className="pill" href="/">
        Back to the home page
      </Link>
    </main>
  );
}
