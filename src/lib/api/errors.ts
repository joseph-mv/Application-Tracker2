export class ApiRequestError extends Error {
  code: string;
  status: number;
  fields?: Record<string, string[] | undefined>;

  constructor(
    code: string,
    message: string,
    status: number,
    fields?: Record<string, string[] | undefined>,
  ) {
    super(message);
    this.name = "ApiRequestError";
    this.code = code;
    this.status = status;
    this.fields = fields;
  }
}

export class ApiNetworkError extends Error {
  constructor(message = "Network error. Please check your connection and try again.") {
    super(message);
    this.name = "ApiNetworkError";
  }
}
