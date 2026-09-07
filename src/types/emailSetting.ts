export interface EmailSetting {
  id: string;
  provider: string;
  server: string;
  port: number;
  sender_name: string;
  sender_email: string;
  username: string;
  password: string;
  created_at: string;
  updated_at: string | null;
}

export interface EmailSettingUpdateRequest {
  provider?: string;
  server?: string;
  port?: number;
  sender_name?: string;
  sender_email?: string;
  username?: string;
  password?: string;
}

export interface TestEmailRequest {
  to_email: string;
  subject?: string;
  message?: string;
  settings?: EmailSettingUpdateRequest;
}