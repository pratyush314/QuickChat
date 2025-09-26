import {
  checkAuth,
  login,
  signup,
  updateProfile,
} from "#controllers/user.controller.js";
import { isLoggedIn } from "#middlewares/auth.js";
import express from "express";

const userRouter = express.Router();

userRouter.post("/sign-up", signup);
userRouter.post("/login", login);
userRouter.put("/update-profile", isLoggedIn, updateProfile);
userRouter.get("/check", isLoggedIn, checkAuth);

export default userRouter;
