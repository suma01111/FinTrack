import AppError from '../utils/AppError.js';

export const validate = (schema, source = 'body') => (request, _response, next) => {
  const result = schema.safeParse(request[source]);
  if (!result.success) {
    const details = result.error.issues.map((issue) => ({
      field: issue.path.join('.'),
      message: issue.message,
    }));
    return next(new AppError('Please correct the highlighted fields', 422, details));
  }
  if (source === 'query') {
    request.validatedQuery = result.data;
  } else {
    request[source] = result.data;
  }
  return next();
};

