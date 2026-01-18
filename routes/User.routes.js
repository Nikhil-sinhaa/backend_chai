// Import Express framework
import express from 'express'

// Import the registerUser controller function
// This function contains the logic for user registration
import { registerUser } from '../controller/user.controller.js'

// Create a new Express Router instance
// Router is used to define modular route handlers
const router = express.Router()
// router.get("/register",registerUser)
// Define a GET route for user registration
// "/register" is the route path
// registerUser is the callback (controller) function
router.post("/register", registerUser);
router.get("/verify/:token" ,verifyUser);
// Export the router so it can be used in the main app file
export default router
 