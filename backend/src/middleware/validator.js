/**
 * Input Validation Middleware
 */
export const validateRequest = (validator) => {
  return (req, res, next) => {
    const { error, value } = validator(req.body);

    if (error) {
      const err = new Error(error.details[0].message);
      err.isJoi = true;
      err.details = error.details;
      return next(err);
    }

    req.body = value;
    next();
  };
};

export default {
  validateRequest,
};
