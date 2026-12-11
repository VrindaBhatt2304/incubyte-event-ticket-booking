import { HttpError } from "../utils/errors.js";
export const validate =
  (schema, source = "body") =>
  (req, res, next) => {
    const result = schema.safeParse(req[source]);
    if (!result.success)
      return next(
        new HttpError(
          400,
          result.error.issues
            .map((i) => `${i.path.join(".")}: ${i.message}`)
            .join("; "),
        ),
      );
    req[source] = result.data;
    next();
  };
