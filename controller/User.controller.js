// ===============================
// IMPORT REQUIRED MODULES
// ===============================

// Import User model to interact with "users" collection in MongoDB
// This model is created using mongoose schema
import User from "../model/user.model.js";

// Import crypto module
// Used to generate random secure tokens (for email verification)
import crypto from "crypto";

// Import nodemailer
// Used to send emails from Node.js
import nodemailer from "nodemailer";

// Import bcryptjs
// Used to hash passwords and compare hashed passwords securely
import bcrypt from "bcryptjs";

// Import jsonwebtoken
// Used to create JWT tokens for authentication
import jwt from "jsonwebtoken";


// ===============================
// REGISTER USER CONTROLLER
// ===============================

// Async function because we are using await inside it
// This function handles user registration
const registerUser = async (req, res) => {
  try {
    // Extract name, email, password from request body
    // req.body contains data sent from frontend or Postman
    const { name, email, password } = req.body;

    // Validate input fields
    // If any field is missing, stop execution
    if (!name || !email || !password) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    // Check if a user with same email already exists
    // Prevents duplicate registrations
    const existingUser = await User.findOne({ email });

    // If user already exists, stop registration
    if (existingUser) {
      return res.status(400).json({
        message: "User already exists",
      });
    }

    // Hash the password before saving
    // bcrypt.hash converts plain password into secure hash
    // 10 is salt rounds (higher = more secure but slower)
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create a new user in database
    // Password stored is hashed, NOT plain text
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
    });

    // Generate random verification token
    // This token will be used to verify email
    const token = crypto.randomBytes(32).toString("hex");

    // Store verification token in user document
    user.verificationToken = token;

    // Save updated user to database
    await user.save();

    // Create nodemailer transporter
    // Transporter is responsible for sending emails
    const transporter = nodemailer.createTransport({
      host: process.env.MAILTRAP_HOST,       // Mail server host
      port: process.env.MAILTRAP_PORT,       // Mail server port
      secure: false,                         // false for Mailtrap
      auth: {
        user: process.env.MAILTRAP_USERNAME, // Mailtrap username
        pass: process.env.MAILTRAP_PASSWORD, // Mailtrap password
      },
    });

    // Define email content and recipient
    const mailOption = {
      from: process.env.MAILTRAP_SENDEREMAIL, // Sender email
      to: user.email,                         // Receiver email
      subject: "Verify your email",           // Email subject
      html: `
        <p>Please click the link below to verify your email:</p>
        <a href="${process.env.BASE_URL}/api/v1/users/verify/${token}">
          Verify Email
        </a>
      `, // HTML email body
    };

    // Send verification email
    await transporter.sendMail(mailOption);

    // Send success response to client
    return res.status(201).json({
      message: "User registered successfully. Please verify your email.",
      success: true,
    });

  } catch (error) {
    // Catch any error that occurs above
    return res.status(500).json({
      message: "User registration failed",
      error: error.message,
    });
  }
};


// ===============================
// VERIFY USER CONTROLLER
// ===============================

// This function verifies user email using token
const verifyUser = async (req, res) => {
  try {
    // Extract token from URL parameters
    // Example: /verify/:token
    const { token } = req.params;

    // If token is missing, return error
    if (!token) {
      return res.status(400).json({
        message: "Invalid token",
      });
    }

    // Find user whose verificationToken matches the token
    const user = await User.findOne({ verificationToken: token });

    // If no user found, token is invalid or expired
    if (!user) {
      return res.status(400).json({
        message: "Invalid or expired token",
      });
    }

    // Mark user as verified
    user.isVerified = true;

    // Remove verification token after use
    // Prevents reuse of same token
    user.verificationToken = undefined;

    // Save updated user data
    await user.save();

    // Send success response
    return res.status(200).json({
      message: "Email verified successfully",
    });

  } catch (error) {
    // Handle verification errors
    return res.status(500).json({
      message: "Email verification failed",
    });
  }
};


// ===============================
// LOGIN USER CONTROLLER
// ===============================

// This function handles user login
const login = async (req, res) => {
  try {
    // Extract email and password from request body
    const { email, password } = req.body;

    // Validate login fields
    if (!email || !password) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    // Find user by email
    const user = await User.findOne({ email });

    // If user does not exist, login fails
    if (!user) {
      return res.status(400).json({
        message: "Invalid email or password",
      });
    }

    // Compare entered password with hashed password in DB
    const isMatch = await bcrypt.compare(password, user.password);

    // If passwords do not match, login fails
    if (!isMatch) {
      return res.status(400).json({
        message: "Invalid email or password",
      });
    }

    // Create JWT token for authentication
    const token = jwt.sign(
      { id: user._id, role: user.role },   // Payload
      process.env.JWT_SECRET,              // Secret key
      { expiresIn: "24h" }                 // Token expiry
    );

    // Cookie options for security
    const cookieOptions = {
      httpOnly: true,      // JS cannot access cookie
      secure: false,       // true in production with HTTPS
      maxAge: 24 * 60 * 60 * 1000, // 1 day expiry
    };

    // Store JWT token in browser cookie
    res.cookie("token", token, cookieOptions);

    // Send login success response
    return res.status(200).json({
      message: "Login successful",
      user: {
        id: user._id,
        name: user.name,
        role: user.role,
      },
    });

  } catch (error) {
    // Handle login errors
    return res.status(500).json({
      message: "Login failed",
    });
  }
};


// ===============================
// EXPORT CONTROLLERS
// ===============================

// Export functions so they can be used in routes
export { registerUser, verifyUser, login };
