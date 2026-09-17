export interface Notification {
  id: string;
  user_id: string;
  title: string;
  body?: string | null;
  type: string; // absent | late | leave_request | leave_approved | leave_rejected | notice
  link?: string | null;
  is_read: boolean;
  created_date: string;
  modified_date: string;
}
