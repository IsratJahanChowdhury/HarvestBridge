import type { ErrorRequestHandler, RequestHandler } from "express";
import { AppError } from "../errors/app-error.ts";
import { logger } from "../../infrastructure/logger.ts";

export const notFoundHandler: RequestHandler = (request, _response, next) => {
  next(
    new AppError(
      404,
      "NOT_FOUND",
      `Route ${request.method} ${request.path} was not found`,
    ),
  );
};

export const errorHandler: ErrorRequestHandler = (
  error: unknown,
  _request,
  response,
  _next,
) => {
  const knownError = error instanceof AppError;
  const statusCode = knownError ? error.statusCode : 500;
  const code = knownError ? error.code : "INTERNAL_SERVER_ERROR";
  const message = knownError ? error.message : "An unexpected error occurred";

  logger.error({ err: error, statusCode, code }, "Request failed");
  response.status(statusCode).json({ error: { code, message } });
};
