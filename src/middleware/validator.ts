import { Request, Response, NextFunction } from "express";
import Joi from "joi";

export const validateRequest = (schema: Joi.ObjectSchema) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const { error } = schema.validate(req.body, { abortEarly: false });

    if (error) {
      const errors = error.details.map((detail) => ({
        field: detail.path.join("."),
        message: detail.message,
      }));

      res.status(400).json({
        error: "Validation failed",
        details: errors,
      });
      return;
    }

    next();
  };
};

export const schemas = {
  createTopic: Joi.object({
    name: Joi.string().required().min(1).max(200),
    content: Joi.string().required().min(1),
    parentId: Joi.string().allow(null).optional(),
  }),

  updateTopic: Joi.object({
    name: Joi.string().required().min(1).max(200),
    content: Joi.string().required().min(1),
  }),

  createResource: Joi.object({
    topicId: Joi.string().required(),
    url: Joi.string().uri().required(),
    description: Joi.string().required().min(1),
    type: Joi.string()
      .valid("video", "article", "pdf", "link", "image")
      .required(),
  }),

  updateResource: Joi.object({
    url: Joi.string().uri().required(),
    description: Joi.string().required().min(1),
    type: Joi.string()
      .valid("video", "article", "pdf", "link", "image")
      .required(),
  }),

  createUser: Joi.object({
    name: Joi.string().required().min(1).max(100),
    email: Joi.string().email().required(),
    role: Joi.string().valid("Admin", "Editor", "Viewer").required(),
  }),

  updateUser: Joi.object({
    name: Joi.string().required().min(1).max(100),
    role: Joi.string().valid("Admin", "Editor", "Viewer").required(),
  }),
};
