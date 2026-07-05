export interface FaceEncoding {
  id: string;
  user_id: string;
  user_name?: string | null;
  encoding: number[];
  image_count: number;
  created_at: string;
  updated_at: string | null;
}

export interface FaceEncodingCreateRequest {
  user_id: string;
  encoding: number[];
}

export interface FaceEncodingUpdateRequest {
  encoding?: number[];
  image_path?: string;
}
