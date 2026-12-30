import { AppError } from "../AppError.js";

export function handleUnknownRoute(req, res) {
  throw new AppError(404, "This API route does not exist.");
}

// Express recognises an error handler by its four parameters, so "next" must stay here.
export function handleErrors(error, req, res, next) {
  const isClientError = error.status >= 400 && error.status < 500;

  if (isClientError) {
    return res.status(error.status).json({
      message: error.message,
      fieldErrors: error.fieldErrors ?? {},
    });
  }

  // Unexpected errors may contain private details, so those go to the terminal only.
  console.error(error);
  res.status(500).json({
    message: "Something went wrong on the server. Please try again.",
    fieldErrors: {},
  });
}
