// Public API of the ai-assist module. Other modules import only from here.
export { generatePostmortemDraft, generateSummary } from "./service/ai.service";
export type { GeneratedPostmortem, GeneratedSummary } from "./service/ai.service";
