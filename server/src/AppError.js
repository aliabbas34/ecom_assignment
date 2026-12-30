// Throw this for problems the user can understand or fix.
// The error handler turns it into a JSON response with the given status code.
export class AppError extends Error {
  constructor(status, message, fieldErrors = {}) {
    super(message);
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}
