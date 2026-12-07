import { describe, expect, it } from "vitest";
import { projectAiSdkArtifact } from "../src/ai-sdk";
import { comparison, researchReport } from "../src/fixtures";

describe("AI SDK artifact projection", () => {
  it("accepts the latest typed artifact while ignoring unrelated parts", () => {
    expect(projectAiSdkArtifact([
      { type: "data-starlight-artifact", data: comparison },
      { type: "data-starlight-artifact", data: researchReport },
      { type: "text" },
      { type: "data-external-widget", data: { component: "iframe" } },
    ])).toEqual({ status: "ready", artifact: researchReport });
  });

  it("treats unrelated parts as empty", () => {
    expect(projectAiSdkArtifact([{ type: "text" }])).toEqual({ status: "empty" });
  });

  it("rejects an invalid revision instead of showing a stale artifact", () => {
    expect(projectAiSdkArtifact([
      { type: "data-starlight-artifact", data: comparison },
      { type: "data-starlight-artifact", data: { ...comparison, sources: [] } },
    ])).toEqual({ status: "invalid" });
  });

  it("rejects an oversized artifact", () => {
    expect(projectAiSdkArtifact([
      { type: "data-starlight-artifact", data: "x".repeat(100_001) },
    ])).toEqual({ status: "invalid" });
  });
});
