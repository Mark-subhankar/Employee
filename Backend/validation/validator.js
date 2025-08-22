import { check, validationResult } from "express-validator";

// Validation rules for different routes
const registerValidation = [
  check("name")
    .notEmpty()
    .withMessage("Employee name is required")
    .isLength({ min: 3 })
    .withMessage("Employee name must be at least 3 characters long"),

  check("email")
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Valid email is required"),

  check("password")
    .notEmpty()
    .withMessage("Password is required")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters long"),

  check("salary")
    .optional({ checkFalsy: true })
    .isFloat({ min: 1000 }) // Ensures salary is at least 1000
    .withMessage("Salary must be a number and at least 1000"),

  check("phone")
    .optional({ checkFalsy: true })
    .isLength({ min: 3 })
    .withMessage("Designation must be at least 3 characters long"),
];

const loginValidation = [
  check("email")
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Valid email is required"),

  check("password")
    .notEmpty()
    .withMessage("Password is required")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters long"),
];

// Middleware to handle validation errors
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

export { registerValidation, loginValidation, validate };
