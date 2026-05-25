import { Request, Response, NextFunction } from 'express';
import { APIError } from './errorHandler';

// Validation helper types
interface ValidationRule {
  field: string;
  required?: boolean;
  type?: 'string' | 'number' | 'boolean' | 'array' | 'object' | 'email';
  minLength?: number;
  maxLength?: number;
  min?: number;
  max?: number;
  enum?: any[];
  custom?: (value: any) => boolean;
  message?: string;
}

// Email regex
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Validate a single field
const validateField = (value: any, rule: ValidationRule): string | null => {
  const { field, required, type, minLength, maxLength, min, max, enum: enumValues, custom, message } = rule;

  // Check required
  if (required && (value === undefined || value === null || value === '')) {
    return message || `${field} is required`;
  }

  // Skip other validations if value is not provided and not required
  if (value === undefined || value === null) {
    return null;
  }

  // Type validation
  if (type) {
    switch (type) {
      case 'string':
        if (typeof value !== 'string') {
          return message || `${field} must be a string`;
        }
        break;
      case 'number':
        if (typeof value !== 'number' || isNaN(value)) {
          return message || `${field} must be a number`;
        }
        break;
      case 'boolean':
        if (typeof value !== 'boolean') {
          return message || `${field} must be a boolean`;
        }
        break;
      case 'array':
        if (!Array.isArray(value)) {
          return message || `${field} must be an array`;
        }
        break;
      case 'object':
        if (typeof value !== 'object' || Array.isArray(value)) {
          return message || `${field} must be an object`;
        }
        break;
      case 'email':
        if (typeof value !== 'string' || !emailRegex.test(value)) {
          return message || `${field} must be a valid email`;
        }
        break;
    }
  }

  // String length validation
  if (typeof value === 'string') {
    if (minLength !== undefined && value.length < minLength) {
      return message || `${field} must be at least ${minLength} characters`;
    }
    if (maxLength !== undefined && value.length > maxLength) {
      return message || `${field} must be at most ${maxLength} characters`;
    }
  }

  // Number range validation
  if (typeof value === 'number') {
    if (min !== undefined && value < min) {
      return message || `${field} must be at least ${min}`;
    }
    if (max !== undefined && value > max) {
      return message || `${field} must be at most ${max}`;
    }
  }

  // Enum validation
  if (enumValues && !enumValues.includes(value)) {
    return message || `${field} must be one of: ${enumValues.join(', ')}`;
  }

  // Custom validation
  if (custom && !custom(value)) {
    return message || `${field} is invalid`;
  }

  return null;
};

// Create validation middleware
export const validate = (rules: ValidationRule[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const errors: string[] = [];

    for (const rule of rules) {
      const value = req.body[rule.field];
      const error = validateField(value, rule);
      if (error) {
        errors.push(error);
      }
    }

    if (errors.length > 0) {
      return res.status(400).json({
        error: 'Validation failed',
        code: 'VALIDATION_ERROR',
        details: errors,
      });
    }

    next();
  };
};

// Common validation rules
export const registerValidation = validate([
  { field: 'email', required: true, type: 'email' },
  { field: 'password', required: true, type: 'string', minLength: 6, message: 'Password must be at least 6 characters' },
  { field: 'name', required: true, type: 'string', minLength: 1, maxLength: 100 },
]);

export const loginValidation = validate([
  { field: 'email', required: true, type: 'email' },
  { field: 'password', required: true, type: 'string' },
]);

export const inventoryItemValidation = validate([
  { field: 'name', required: true, type: 'string', minLength: 1, maxLength: 200 },
  { field: 'quantity', required: true, type: 'string' },
]);

export const recipeGenerationValidation = validate([
  { field: 'ingredients', required: true, type: 'array', message: 'Ingredients must be an array' },
  { field: 'servings', type: 'number', min: 1, max: 20 },
]);
