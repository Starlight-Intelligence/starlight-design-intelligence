"use client";

import { useState } from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { StarlightButton } from "@starlight/living-design";
import { ArtifactRenderer } from "@starlight/living-agent-ui";
import { projectAiSdkArtifact } from "@starlight/living-agent-ui/ai-sdk";
import type { ReviewMessage } from "./message";

const transport = new DefaultChatTransport<ReviewMessage>({ api: "/api/agent-fixture" });

export function StreamReview() {
  const { error, messages, sendMessage, setMessages, status } =
    useChat<ReviewMessage>({ transport });
  const [starting, setStarting] = useState(false);
  const assistant = messages.findLast(({ role }) => role === "assistant");
  const result = projectAiSdkArtifact(assistant?.parts ?? []);
  const busy = starting || status === "submitted" || status === "streaming";
  const summary = assistant?.parts.flatMap((part) =>
    part.type === "text" ? [part.text] : [],
  ).join("");

  async function runReview() {
    setStarting(true);
    setMessages([]);
    try {
      await sendMessage({ text: "Show the evidence review" });
    } finally {
      setStarting(false);
    }
  }

  return (
    <div className="stream-review__grid">
      <section className="stream-review__control" aria-labelledby="review-request">
        <h2 id="review-request">Review request</h2>
        <p>Uses a fixed example. No model call is required.</p>
        <StarlightButton onClick={runReview} disabled={busy}>
          {result.status === "ready" ? "Run again" : "Run sample review"}
        </StarlightButton>
        <p role="status">{busy ? "Receiving the review…" : summary}</p>
        {error && <p role="alert">The stream was interrupted. Run the sample again.</p>}
      </section>
      <section className="stream-review__artifact" aria-labelledby="review-output" aria-busy={busy}>
        <h2 id="review-output">Report</h2>
        {result.status === "ready" && <ArtifactRenderer input={result.artifact} />}
        {result.status === "invalid" && (
          <p role="alert">The report failed validation. Run the sample again.</p>
        )}
        {result.status === "empty" && <p>The report will appear here.</p>}
      </section>
    </div>
  );
}
