// Audit Service: Full Auditable Log with AI vs Human Action Tracking
import { db } from "../db/db-adapter";
import { AuditEvent } from "../types";

export interface AuditFilters {
  initiativeId?: string;
  isAi?: boolean;
  actorName?: string;
  eventType?: string;
  startDate?: string;
  endDate?: string;
}

export class AuditService {
  getAuditEvents(filters?: AuditFilters): AuditEvent[] {
    let events = db.getAuditEvents();

    if (filters) {
      if (filters.initiativeId) {
        events = events.filter((e) => e.initiative_id === filters.initiativeId);
      }
      if (filters.isAi !== undefined) {
        events = events.filter((e) => e.is_ai === filters.isAi);
      }
      if (filters.actorName) {
        events = events.filter((e) =>
          e.actor_name.toLowerCase().includes(filters.actorName!.toLowerCase())
        );
      }
      if (filters.eventType) {
        events = events.filter((e) => e.event_type === filters.eventType);
      }
      if (filters.startDate) {
        events = events.filter(
          (e) => new Date(e.created_at) >= new Date(filters.startDate!)
        );
      }
      if (filters.endDate) {
        events = events.filter(
          (e) => new Date(e.created_at) <= new Date(filters.endDate!)
        );
      }
    }

    return events;
  }

  logEvent(data: Omit<AuditEvent, "id" | "created_at">): AuditEvent {
    const event: AuditEvent = {
      id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      created_at: new Date().toISOString(),
      ...data,
    };
    return db.createAuditEvent(event);
  }
}

export const auditService = new AuditService();
