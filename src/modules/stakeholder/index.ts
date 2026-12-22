// Public API of the stakeholder module. Other modules import only from here.
export { getStakeholderView } from "./service/stakeholder.service";
export type { StakeholderView } from "./service/stakeholder.service";
export { describeImpact, describeStatus } from "./domain/plain-language";
