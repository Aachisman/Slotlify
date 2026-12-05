import AppError from "../utils/AppError.js";

function validate(schema, source = "body") {
  return (req, res, next) => {
    const result = schema.safeParse(req[source] ?? {});

    if (!result.success) {
      const message = result.error.issues
        .map((issue) =>
          issue.path.length ? `${issue.path.join(".")}: ${issue.message}` : issue.message,
        )
        .join("; ");
      throw new AppError(400, message);
    }

    req[source] = result.data;
    next();
  };
}

export default validate;