// Public API of the incidents module. Other modules import only from here.
export {
  changeIncident,
  closeIncident,
  declareIncident,
  getIncident,
  getIncidentContext,
  getIncidentId,
  listIncidents,
  postNote,
  postUpdate,
  reopenIncident,
  resolveIncident,
} from "./service/incident.service";
export type {
  IncidentContext,
  IncidentDetail,
  IncidentPermissions,
  IncidentSummary,
} from "./service/incident.service";
export { formatIncidentKey, parseIncidentKey, parseKeyQuery } from "./domain/incident-key";
export { ACTIVE_STATUSES, STATUS_ORDER, isActiveStatus } from "./domain/incident-state-machine";
export {
  changeIncidentSchema,
  closeIncidentSchema,
  declareIncidentSchema,
  listIncidentsQuerySchema,
  reopenIncidentSchema,
  resolveIncidentSchema,
} from "./schemas/incident.schema";
export type { ListIncidentsQuery } from "./schemas/incident.schema";
