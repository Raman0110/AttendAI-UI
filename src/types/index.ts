export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  skip: number;
  limit: number;
}

export interface FormProps<T> {
  onClose: () => void;
  isNew: boolean;
  id?: string;
  data?: T | null;
}

export interface Option {
  label: string;
  value: string | number | boolean;
}
