export type NoticeRecipientScope = "all_students" | "program" | "semester" | "custom" | "classes";

export interface NoticeClassId {
  program_id: string;
  semester_id: string;
}

export interface NoticeRecipients {
  scope: NoticeRecipientScope;
  program_id?: string;
  semester_id?: string;
  user_ids?: string[];
  class_ids?: NoticeClassId[];
}

export interface SendNoticeRequest {
  subject: string;
  body: string;
  recipients: NoticeRecipients;
}