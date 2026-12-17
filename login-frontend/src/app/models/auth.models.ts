export interface LoginRequest {
  username: string;
  password: string;
}

export interface ApiMessageResponse {
  message: string;
}

export interface ApiErrorResponse {
  timestamp?: string;
  status?: number;
  error?: string;
}
