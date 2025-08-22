import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import employee from "../Backend/Route/employee.js";
import connectToDatabase from "../Backend/db.js";

const app = express();
app.use(express.json());

app.use(cors());

app.use(cookieParser());

app.use("/employee", employee);

connectToDatabase()
  .then(() => {
    app.listen(process.env.PORT, () => {
      console.log("Server running on port 8081...");
    });
  })
  .catch((err) => {
    console.error("Failed to connect to the database:", err);
  });
