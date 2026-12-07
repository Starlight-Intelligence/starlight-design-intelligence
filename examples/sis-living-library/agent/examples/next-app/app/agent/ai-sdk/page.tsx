import type { Metadata } from "next";
import Link from "next/link";
import { StreamReview } from "./stream-review";
import "./review.css";

export const metadata: Metadata = {
  title: "Streamed evidence review · Starlight Living Agent UI",
};

export default function ReviewPage() {
  return (
    <div className="sla-workbench" data-theme="midnight">
      <main className="stream-review">
        <nav aria-label="Examples">
          <Link href="/agent">Agent workbench</Link>
        </nav>
        <header>
          <h1>Streamed evidence review</h1>
          <p>Inspect a source-linked report delivered through Vercel AI SDK UI.</p>
        </header>
        <StreamReview />
      </main>
    </div>
  );
}
