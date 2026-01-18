// Import mongoose to define schema and model for MongoDB
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
// Create a new schema for basic authentication
// This schema supports user verification and password reset functionality
const userSchema = new mongoose.Schema(
  {
    // Stores the full name of the user
    name: String,

    // Stores the user's email address (used for login and communication)
    email: String,

    // Stores the user's password (should be hashed before saving)
    password: String,

    // Defines the role of the user for authorization purposes
    role: {
      type: String,               // Role is stored as a string
      enum: ["user", "admin"],     // Only allowed roles
      default: "user",             // Default role assigned to new users
    },

    // Indicates whether the user's email/phone has been verified
    isVerified: {
      type: Boolean,               // True if verified, false otherwise
      default: false,              // Users are unverified by default
    },

    // Token used to verify user via OTP or verification link
    verificationToken: {
      type: String,                // Stores verification token
    },

    // Token generated when user requests password reset
    // Can be used as an OTP or reset link identifier
    resetPasswordtToken: {
      type: String,                // Stores password reset token
    },

    // Expiry date/time for password reset token
    // Used to invalidate old or expired tokens
    resetPasswordExpires: {
      type: Date,                  // Stores token expiration time
    },

    // createdAt and updatedAt timestamps will be handled automatically
  },
  {
    // Enables automatic creation of createdAt and updatedAt fields
    timestamps: true,
  }
);
userSchema.pre("save", async function(next){
  if(this.isModified("password")){
    this.password =await bcrypt.hash(this.password,10)
  }
  next()
})
// Create a User model based on the defined schema
// This model represents the 'users' collection in MongoDB
const User = mongoose.model("User", userSchema);

// Export the User model for use in other parts of the application
export default User;
