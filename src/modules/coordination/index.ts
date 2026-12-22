// Public API of the coordination module. Other modules import only from here.
export {
  addParticipant,
  handoverCommand,
  joinIncident,
  removeParticipant,
} from "./service/coordination.service";
export { addParticipantSchema, handoverSchema, joinSchema } from "./schemas/participant.schema";
export { ASSIGNABLE_ROLES, SELF_JOIN_ROLES } from "./domain/commander-rules";
