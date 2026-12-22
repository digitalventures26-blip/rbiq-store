export default class ApiError extends Error {
  constructor(status, message, code) {
    super(message);
    this.status = status;
    this.code = code; // optional machine-readable string, e.g. PHONE_NOT_VERIFIED
  }
}