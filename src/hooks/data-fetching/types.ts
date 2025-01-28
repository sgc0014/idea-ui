export interface MainResponse<Data> {
  message: string;
  status_code: number;
  code: number;
  data: Data;
}
