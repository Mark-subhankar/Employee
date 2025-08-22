import express from "express";
import connectToDatabase from "../db.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import {
  registerValidation,
  loginValidation,
  validate
} from "../validation/validator.js";

const router = express.Router();

// Create Employee =====>
router.post("/register", registerValidation, validate, async (req, res) => {
  const { name, email, phone, salary, password } = req.body;

  if (!name || !email || !password || !phone || !salary) {
    return res.status(400).json({ message: "All fields are required" });
  }

  try {
    const db = await connectToDatabase();

    const [rows] = await db.query(
      "SELECT * FROM mst_employee_details WHERE email = ?",
      [email]
    );

    if (rows.length > 0) {
      return res.status(409).json({ message: "Employee already exists" });
    }

    const hashPassword = await bcrypt.hash(password, 10);

    await db.query(
      "INSERT INTO mst_employee_details(name, email, password, phone, salary) VALUES(?, ?, ?, ?, ?)",
      [name, email, hashPassword, phone, salary]
    );

    return res.status(201).json({ message: "Employee created successfully" });
  } catch (error) {
    console.error("Error registering employee:", error);
    return res.status(500).json({ message: "Internal Server Error", error: error.message });
  }
});

// Retrieve details of a specific employee  ==========>
router.get("/fetch/employee/:id", async (req, res) => {
  const emp_id = req.params.id;

  if (!emp_id) {
    return res.status(400).json({ message: "Employee ID is required" });
  }

  try {
    const db = await connectToDatabase();
    const [fetchAllEmployee] = await db.query(
      "SELECT * FROM mst_employee_details WHERE id = ?",
      [emp_id]
    );

    return res.status(200).json({ employee: fetchAllEmployee });
  } catch (error) {
    console.error("Error fetching Employee data:", error);
    return res.status(500).json({ message: "Internal server error", error: error.message });
  }
});

// Update employee details =================>
router.put("/edit/employee/:id", validate, async (req, res) => {
  const emp_id = req.params.id;
  const { name, email, phone, salary } = req.body;

  if (!emp_id) {
    return res.status(400).json({ message: "Employee ID is required" });
  }

  try {
    const db = await connectToDatabase();

    const [employeeExist] = await db.query(
      "SELECT * FROM mst_employee_details WHERE id = ?",
      [emp_id]
    );

    if (employeeExist.length === 0) {
      return res.status(404).json({ message: "Employee does not exist" });
    }

    await db.query(
      `UPDATE mst_employee_details 
         SET name = COALESCE(?, name), 
             email = COALESCE(?, email),
             salary = COALESCE(?, salary),
             phone = COALESCE(?, phone)
       WHERE id = ?`,
      [name, email, salary, phone, emp_id]
    );

    return res.status(200).json({ message: "Employee updated successfully" });
  } catch (error) {
    return res.status(500).json({ message: "Internal Server Error", error: error.message });
  }
});

// Delete an employee ===============>
router.delete("/delete/employee/:id", async (req, res) => {
  const emp_id = req.params.id;

  if (!emp_id) {
    return res.status(400).json({ message: "Employee ID is required" });
  }

  try {
    const db = await connectToDatabase();

    const [EmployeeExist] = await db.query(
      "SELECT * FROM mst_employee_details WHERE id = ?",
      [emp_id]
    );

    if (EmployeeExist.length === 0) {
      return res.status(404).json({ message: "Employee does not exist" });
    }

    await db.query("DELETE FROM mst_employee_details WHERE id = ?", [emp_id]);

    return res.status(200).json({ message: "Employee deleted successfully" });
  } catch (error) {
    return res.status(500).json({ message: "Internal Server Error", error: error.message });
  }
});

// Login API =================>
router.post("/login", loginValidation, validate, async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "All fields are required" });
  }

  try {
    const db = await connectToDatabase();
    const [rows] = await db.query(
      "SELECT * FROM mst_employee_details WHERE email = ?",
      [email]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "Employee does not exist" });
    }

    const isMatch = await bcrypt.compare(password, rows[0].password);

    if (!isMatch) {
      return res.status(401).json({ message: "Invalid password" });
    }

    const token = jwt.sign(
      { id: rows[0].id, email: rows[0].email },
      "S@rt12",
      { expiresIn: "1h" }
    );

    return res.status(200).json({ token, employee: rows[0] });
  } catch (error) {
    console.error("Error logging in employee:", error);
    return res.status(500).json({ message: "Internal Server Error", error: error.message });
  }
});

// List employees with pagination =================>
router.get("/fetch/all", async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const offset = (page - 1) * limit;

  try {
    const db = await connectToDatabase();

    const [totalRows] = await db.query(
      "SELECT COUNT(*) AS totalItems FROM mst_employee_details"
    );
    const totalItems = totalRows[0].totalItems;

    const [items] = await db.query(
      "SELECT * FROM mst_employee_details LIMIT ? OFFSET ?",
      [limit, offset]
    );

    return res.json({
      items,
      pagination: {
        totalItems,
        currentPage: page,
        totalPages: Math.ceil(totalItems / limit),
        limit,
      },
    });
  } catch (error) {
    console.error("Error fetching employee data:", error);
    return res.status(500).json({
      message: "Internal server error",
      error: error.message,
    });
  }
});

export default router;
