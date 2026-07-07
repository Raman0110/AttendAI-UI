export interface AttendanceRecord {
  id: string;
  user_id: string;
  user_name?: string | null;
  time: string;
  date: string;
  status: string;
  confidence: number | null;
  created_at: string;
}

export interface AttendanceCreateRequest {
  user_id: string;
  time: string;
  date: string;
  status: string;
  confidence?: number;
}

export interface AttendanceUpdateRequest {
  time?: string;
  status?: string;
  confidence?: number;
}

export interface ScanMatchResult {
  user_id: string | null;
  user_name: string | null;
  confidence: number | null;
  attendance: AttendanceRecord | null;
  status: "matched" | "already_marked" | "unrecognized" | "pending";
}

export interface ScanBatchImagesRequest {
  images: string[];
}

export interface ScanBatchResponse {
  results: ScanMatchResult[];
}
