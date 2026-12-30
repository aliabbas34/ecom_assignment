import { AppError } from "./AppError.js";

export const LARGEST_DATABASE_ID = 2147483647;

// IDs in the URL arrive as text. An ID that cannot exist gets the same "not found"
// answer as an ID that is missing from the database.
export function parseId(idText, notFoundMessage) {
  const id = Number(idText);

  if (!Number.isInteger(id) || id < 1 || id > LARGEST_DATABASE_ID) {
    throw new AppError(404, notFoundMessage);
  }

  return id;
}
