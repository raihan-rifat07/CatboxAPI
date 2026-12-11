import Link from "next/link";

export default function NotFound() {
  return (
    <main className="not-found">
      <p className="eyebrow">404</p>
      <h1>Page not found</h1>
      <p className="hero-copy">This link does not exist here. Short links stop resolving if the server store was reset.</p>
      <Link className="button primary not-found-btn" href="/">Back to upload</Link>
    </main>
  );
}
