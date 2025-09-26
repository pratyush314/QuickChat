import {
  getMessages,
  getUsersForSidebar,
  markMessageAsSeen,
  sendMessage,
} from "#controllers/message.controller.js";
import { isLoggedIn } from "#middlewares/auth.js";
import { Router } from "express";

const messageRouter = Router();

messageRouter.get("/users", isLoggedIn, getUsersForSidebar);
messageRouter.get("/:id", isLoggedIn, getMessages);
messageRouter.put("/mark/:id", isLoggedIn, markMessageAsSeen);
messageRouter.post("/send/:id", isLoggedIn, sendMessage);

export default messageRouter;
