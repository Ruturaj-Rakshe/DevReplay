import {
  createABlog,
  deleteBlogById,
  findAllBlogs,
  findBlogById,
  updateBlogById,
} from "../repositories/blogRepositories.js";

export async function createBlog(
  title: string,
  content: string,
  userId: number,
) {
  const newBlog = await createABlog(title, content, userId);
  return newBlog;
}

export async function getAllBlogs(userId: number) {
  const blogs = await findAllBlogs(userId);
  return blogs;
}

export async function getABlog(blogId: number, userId: number) {
  const blog = await findBlogById(blogId, userId);
  return blog;
}

export async function updateBlog(
  blogId: number,
  userId: number,
  input: {
    title?: string;
    content?: string;
  },
) {
  const updatedBlog = await updateBlogById(blogId, userId, input);

  return updatedBlog;
}
    
export async function deleteBlog(
    blogId: number,
    userId: number
): Promise<boolean> {
    return deleteBlogById(blogId, userId);
}
