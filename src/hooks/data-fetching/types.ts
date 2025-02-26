export interface MainResponse<Data> {
  message: string;
  status_code: number;
  code: number;
  data: Data;
}
export interface NoDataResponse {
  message: string;
  status_code: number;
  code: number;
}

