export interface FaceEncoding {
  id: string;
  user_id: string;
  user_name?: string | null;
  encoding?: number[] | null;
  embedding_512?: number[] | null;
  detection_box?: number[] | null;
  detection_score?: number | null;
  image_count: number;
  pose_label?: string | null;
  created_at: string;
  updated_at: string | null;
}

export interface FaceEncodingCreateRequest {
  user_id: string;
  encoding: number[];
}

export interface FaceEncodingCreateFromImageRequest {
  user_id: string;
  image_base64: string;
  pose_label?: string;
}

export interface FaceEncodingUpdateRequest {
  encoding?: number[];
  image_path?: string;
}
