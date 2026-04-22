import Joi from 'joi';

export const validateLogin = (data) => {
  const schema = Joi.object({
    username: Joi.string()
      .alphanum()
      .min(3)
      .max(30)
      .required(),
    password: Joi.string()
      .min(8)
      .pattern(/[A-Z]/)    // At least one uppercase
      .pattern(/[a-z]/)    // At least one lowercase
      .pattern(/[0-9]/)    // At least one number
      .pattern(/[\W_]/)    // At least one special character
      .required()
      .messages({
        'string.pattern.base': 'Password must include uppercase, lowercase, number, and special character',
        'string.min': 'Password must be at least 8 characters',
      }),
  });
  return schema.validate(data);
};

export const validateCreateCampaign = (data) => {
  const schema = Joi.object({
    name: Joi.string().required(),
    description: Joi.string().optional(),
    templateId: Joi.string().required(),
    startTime: Joi.date().optional(),
    templateVars: Joi.object().optional(),
  });
  return schema.validate(data);
};

export const validateCreateTemplate = (data) => {
  const schema = Joi.object({
    name: Joi.string().required(),
    body: Joi.string().required(),
    headerText: Joi.string().optional(),
    footerText: Joi.string().optional(),
  });
  return schema.validate(data);
};

export const validateUpdateTemplate = (data) => {
  const schema = Joi.object({
    name: Joi.string().optional(),
    body: Joi.string().optional(),
    headerText: Joi.string().optional(),
    footerText: Joi.string().optional(),
  });
  return schema.validate(data);
};

export const validateCreateContactGroup = (data) => {
  const schema = Joi.object({
    name: Joi.string().required(),
    campaignId: Joi.string().optional(),
  });
  return schema.validate(data);
};

export const validateBulkCreateContacts = (data) => {
  const schema = Joi.object({
    groupId: Joi.string().required(),
    contacts: Joi.array()
      .items(
        Joi.object({
          phoneNumber: Joi.string().required(),
          name: Joi.string().required(),
          email: Joi.string().email().optional(),
          program: Joi.string().optional(),
        })
      )
      .required(),
  });
  return schema.validate(data);
};

export default {
  validateLogin,
  validateCreateCampaign,
  validateCreateTemplate,
  validateUpdateTemplate,
  validateCreateContactGroup,
  validateBulkCreateContacts,
};
