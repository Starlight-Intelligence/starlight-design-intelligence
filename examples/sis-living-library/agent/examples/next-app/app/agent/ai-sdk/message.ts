import type { UIMessage } from "ai";
import type { Artifact } from "@starlight/living-agent-ui/contracts";

export type ReviewMessage = UIMessage<unknown, { "starlight-artifact": Artifact }>;
