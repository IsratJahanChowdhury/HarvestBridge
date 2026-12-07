import type { RequestHandler } from "express";
import type { z } from "zod";
import { AppError } from "../errors/app-error.ts";

export function validateBody<TSchema extends z.ZodType>(
  schema: TSchema,
): RequestHandler {
  return (request, _response, next) => {
    const result = schema.safeParse(request.body);

    if (!result.success) {
      next(new AppError(400, "VALIDATION_ERROR", "Request body is invalid"));
      return;
    }

    request.body = result.data;
    next();
  };
}
