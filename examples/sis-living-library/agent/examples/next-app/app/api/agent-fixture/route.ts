import { createUIMessageStream, createUIMessageStreamResponse } from "ai";
import type { Report } from "@starlight/living-agent-ui/contracts";
import type { ReviewMessage } from "../../agent/ai-sdk/message";

const report: Report = {
  kind: "report",
  title: "Evidence review",
  findings: [
    {
      text: "Stream the findings into a typed report with traceable source links.",
      sourceId: "stream",
    },
    {
      text: "Use a separate agent transport when a workspace needs shared state or tool lifecycle events.",
      sourceId: "events",
    },
  ],
  sources: [
    {
      id: "stream",
      title: "AI SDK UI message streams",
      url: "https://ai-sdk.dev/docs/ai-sdk-ui/stream-protocol",
      excerpt: "Structured data parts accompany text in a UI message stream.",
    },
    {
      id: "events",
      title: "AG-UI event reference",
      url: "https://docs.ag-ui.com/concepts/events",
      excerpt: "The protocol includes lifecycle, tool calls, and shared state.",
    },
  ],
};

export function POST() {
  // This route has one authored response. It reads no visitor input and performs no effects.
  const stream = createUIMessageStream<ReviewMessage>({
    execute({ writer }) {
      writer.write({ type: "text-start", id: "summary" });
      writer.write({
        type: "text-delta",
        id: "summary",
        delta: "The review is ready. Open the cited sources to inspect each finding.",
      });
      writer.write({ type: "text-end", id: "summary" });
      writer.write({ type: "data-starlight-artifact", id: "review", data: report });
    },
  });

  return createUIMessageStreamResponse({ stream });
}
