import type { Request, Response } from "express";

import { createBlog, getAllBlogs, getABlog, updateBlog, deleteBlog } from "../services/blogServices.js";

import { createBlogSchema, updateBlogSchema } from "../validators/blog.validator.js";

export async function createBlogController(req: Request, res: Response) {
  try {
    const userId = req.session.userId;

    if (userId == undefined) {
      return res.status(401).json({
        message: "Authentication required",
      });
    }

    const result = createBlogSchema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({
        message: "Invalid input",
        errors: result.error,
      });
    }

    const { title, content } = result.data;

    const newBlog = await createBlog(title, content, userId);

    return res.status(201).json(newBlog);
  } catch (error) {
    console.error("Failed to create blog:", error);

    return res.status(500).json({
      message: "Couldn't create blog",
    });
  }
}

export async function getBlogsController(req: Request, res: Response) {
  try {
    const userId = req.session.userId;
    if (userId === undefined) {
      return res.status(401).json({
        message: "Authentication required",
      });
    }

    const blogs = await getAllBlogs(userId);

    return res.status(200).json(blogs);
  } catch (error) {
    console.error("Failed to retrieve blogs:", error);

    return res.status(500).json({
      message: "Couldn't retrieve blogs",
    });
  }
}

export async function getBlogByIdController(req: Request, res: Response) {
  try {
    const userId = req.session.userId;

    if (userId === undefined) {
      return res.status(401).json({
        message: "Authentication required",
      });
    }

    const blogId = Number(req.params.id);

    if (!Number.isSafeInteger(blogId) || blogId <= 0 || blogId > 2147483647) {
      return res.status(400).json({
        message: "Invalid blog ID",
      });
    }

    const blog = await getABlog(blogId, userId);

    if (!blog) {
      return res.status(404).json({
        message: "Blog not found",
      });
    }

    return res.status(200).json(blog);
  } catch (error) {
    console.error("Failed to retrieve blog:", error);

    return res.status(500).json({
      message: "Couldn't retrieve blog",
    });
  }
}



export async function updateBlogController(
    req: Request,
    res: Response
) {
    try {
        const userId = req.session.userId;

        if (userId === undefined) {
            return res.status(401).json({
                message: "Authentication required"
            });
        }

        const blogId = Number(req.params.id);

        if (
            !Number.isSafeInteger(blogId) ||
            blogId <= 0 ||
            blogId > 2147483647
        ) {
            return res.status(400).json({
                message: "Invalid blog ID"
            });
        }

        const result = updateBlogSchema.safeParse(req.body);

        if (!result.success) {
            return res.status(400).json({
                message: "Invalid blog data",
                errors: result.error.flatten()
            });
        }

        const updatedBlog = await updateBlog(
            blogId,
            userId,
          {
            ...(result.data.title === undefined
              ? {}
              : { title: result.data.title }),
            ...(result.data.content === undefined
              ? {}
              : { content: result.data.content })
          }
        );

        if (!updatedBlog) {
            return res.status(404).json({
                message: "Blog not found"
            });
        }

        return res.status(200).json(updatedBlog);

    } catch (error) {
        console.error("Failed to update blog:", error);

        return res.status(500).json({
            message: "Couldn't update blog"
        });
    }
}


export async function deleteBlogController(
    req: Request,
    res: Response
) {
    try {
        const userId = req.session.userId;

        if (userId === undefined) {
            return res.status(401).json({
                message: "Authentication required"
            });
        }

        const blogId = Number(req.params.id);

        if (
            !Number.isSafeInteger(blogId) ||
            blogId <= 0 ||
            blogId > 2147483647
        ) {
            return res.status(400).json({
                message: "Invalid blog ID"
            });
        }

        const wasDeleted = await deleteBlog(
            blogId,
            userId
        );

        if (!wasDeleted) {
            return res.status(404).json({
                message: "Blog not found"
            });
        }

        return res.status(200).json({
            message: "Blog deleted successfully"
        });

    } catch (error) {
        console.error("Failed to delete blog:", error);

        return res.status(500).json({
            message: "Couldn't delete blog"
        });
    }
}
