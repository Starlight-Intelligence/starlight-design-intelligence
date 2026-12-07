import { parseArtifact, type Artifact } from "./contracts.js";

type MessagePart = { type: string; data?: unknown };
type ArtifactResult =
  | { status: "empty" }
  | { status: "ready"; artifact: Artifact }
  | { status: "invalid" };

/** Project the latest declared artifact from an AI SDK assistant message. */
export function projectAiSdkArtifact(parts: readonly MessagePart[]): ArtifactResult {
  for (let index = parts.length - 1; index >= 0; index--) {
    const part = parts[index];
    if (part?.type !== "data-starlight-artifact") continue;

    try {
      return { status: "ready", artifact: parseArtifact(part.data) };
    } catch {
      return { status: "invalid" };
    }
  }
  return { status: "empty" };
}
