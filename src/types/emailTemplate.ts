export type EmailTemplateType = "absent" | "late" | "welcome" | "notice" | "Leave_request" | "Leave_review";

export interface EmailTemplate {
  id: string;
  name: string;
  template_type: string;
  subject: string;
  body: string;
  is_active: boolean;
  created_at: string;
  updated_at?: string | null;
}

export interface EmailTemplateRequest {
  name: string;
  template_type: string;
  subject: string;
  body: string;
  is_active: boolean;
}

export type RecipientScope = "all_students" | "program" | "semester" | "custom";

export interface SendEmailRequest {
  template_id: string;
  recipients: {
    scope: RecipientScope;
    program_id?: string;
    semester_id?: string;
    user_ids?: string[];
  };
}

export interface SendEmailResult {
  sent: number;
  failed: number;
  recipients: number;
  errors: string[];
  skipped: string[];
}