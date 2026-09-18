export interface AuditLog {
  id: string;
  actor_id?: string | null;
  actor_name?: string | null;
  action: string;
  entity_type: string;
  entity_id?: string | null;
  before?: any;
  after?: any;
  ip?: string | null;
  user_agent?: string | null;
  created_at: string;
}
