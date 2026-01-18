// ===============================
// IMPORT REQUIRED PACKAGES
// ===============================

// Import mongoose to connect MongoDB
import mongoose from "mongoose";

// Import dotenv to load environment variables
import dotenv from "dotenv";


// ===============================
// ENVIRONMENT CONFIGURATION
// ===============================

// Load variables from .env into process.env
dotenv.config();


// ===============================
// DATABASE CONNECTION FUNCTION
// ===============================

// Function to connect to MongoDB
const db = async () => {
  try {
    // Connect to MongoDB using connection string from .env
    await mongoose.connect(process.env.MONGO_URL);

    // Success log
    console.log("Connected to MongoDB");
  } catch (error) {
    // Error log with details
    console.error("Error connecting to MongoDB:", error.message);

    // Exit process if DB connection fails
    process.exit(1);
  }
};

const verifyUser = async (req,res) =>({
  //get token from url
  //
})

// ===============================
// EXPORT DATABASE FUNCTION
// ===============================

export default db;
      