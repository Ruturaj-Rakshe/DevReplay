
import { Router } from "express";

import {
    createBlogController,
    getBlogsController,
    getBlogByIdController,
    updateBlogController,
    deleteBlogController
} from "../controllers/blogController.js";

const blogRouter = Router();

blogRouter.post("/", createBlogController);

blogRouter.get("/", getBlogsController);

blogRouter.get("/:id", getBlogByIdController);

blogRouter.patch("/:id", updateBlogController);

blogRouter.delete("/:id", deleteBlogController);

export default blogRouter;
