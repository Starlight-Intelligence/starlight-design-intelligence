import Link from "next/link";
import { AgentWorkbench } from "@starlight/living-agent-ui/demo";
import "./agent/ai-sdk/review.css";

export default function Page() {
  return (
    <>
      <AgentWorkbench />
      <nav className="stream-example-nav" aria-label="Additional examples">
        <Link href="/agent/ai-sdk">Try the Vercel AI SDK UI example</Link>
      </nav>
    </>
  );
}
