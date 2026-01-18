// ===============================
// HOW TO RUN THE PROJECT
// ===============================

// Run the server using Node.js
// `node index.js` starts the server using Node runtime

// Or run using Bun (alternative JavaScript runtime)
// `bun index.js` does the same thing but with Bun


// ===============================
// PROJECT INITIALIZATION COMMANDS
// ===============================

// Initialize a new Node.js project
// `npm init` creates package.json which manages dependencies & scripts

// Create a `.env` file to store sensitive values like PORT, DB URL, secrets
// Keeping secrets in .env prevents exposing them in code
// Example:
// PORT=4000
// BASE_URL=http://localhost:3000
// DB_URL=your_database_url

// Install Express framework
// Express helps us create server, routes, middleware easily
// `npm i express`

// Install nodemon as a development dependency
// Nodemon automatically restarts server when code changes
// `npm i -D nodemon`

// Add this script to package.json to start server with nodemon
// "scripts": {
//   "start": "nodemon index.js"
// }

// Start the server using the script
// `npm run start`

// Install dotenv to load environment variables from .env file
// `npm i dotenv`

// Install cors to allow frontend and backend to communicate
// `npm i cors`


// ===============================
// IMPORTING REQUIRED MODULES
// ===============================

// Import Express framework using ES module syntax
// Express is the core backend framework
import express from "express";

// Import dotenv to read environment variables from .env file
// dotenv loads variables into process.env
import dotenv from "dotenv";

// Import CORS middleware
// CORS controls which frontend can access this backend
import cors from "cors";

// Import database connection function
// This file contains MongoDB connection logic
import db from "./utils/db.js";

// Import user-related routes
// Keeps routes separated and clean
import userRoutes from "./routes/User.routes.js";

// Import cookie-parser
// Allows reading cookies from incoming requests
import cookieParser from "cookie-parser";


// ===============================
// APP INITIALIZATION
// ===============================

// Create an Express application instance
// This `app` object controls the entire server
const app = express();


// ===============================
// ENVIRONMENT CONFIGURATION
// ===============================

// Load variables from .env file into process.env
// MUST be called before using process.env values
dotenv.config();

// Read PORT value from environment variables
// If PORT is not defined, fallback to 4000
const port = process.env.PORT || 4000;


// ===============================
// MIDDLEWARE SETUP
// ===============================

// Enable CORS middleware
// This allows frontend requests to reach backend
app.use(
  cors({
    origin: process.env.BASE_URL, 
    // Only this frontend URL is allowed to access backend

    methods: ["GET", "POST", "PUT", "PATCH"],  
    // ❌ "UPDATE" is NOT a valid HTTP method
    // ✔️ Correct methods are GET, POST, PUT, PATCH, DELETE

    allowedHeaders: ["Content-Type", "Authorization"],
    // These headers are allowed in requests
  })
);

// Middleware to parse incoming JSON request bodies
// Required for APIs that accept JSON data
app.use(express.json());

// Middleware to parse URL-encoded form data
// extended:true allows nested objects
app.use(express.urlencoded({ extended: true }));

// Middleware to parse cookies from requests
// Required for JWT stored in cookies
app.use(cookieParser());


// ===============================
// ROUTES
// ===============================

// Root route
// Used as a health check to confirm server is running
app.get("/", (req, res) => {
  res.send("Hello World!");
});

// Test route
// Demonstrates basic routing
app.get("/Nikhil", (req, res) => {
  res.send("Nikhil Sinha is boss");
});

// NOTE:
// Writing all logic inside routes becomes unmanageable
// So controllers & routes are separated (MVC pattern)


// ===============================
// DEBUGGING
// ===============================

// Print PORT to verify .env is loaded correctly
console.log(process.env.PORT);


// ===============================
// DATABASE CONNECTION
// ===============================

// Connect to MongoDB when server starts
// If DB connection fails, server should not continue
db();


// ===============================
// API ROUTES
// ===============================

// All user-related routes start with this base path
// Example: /api/v1/users/register
app.use("/api/v1/users/", userRoutes);


// ===============================
// SERVER START
// ===============================

// Start the Express server
// The callback runs once server starts successfully
app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});
