import { prisma } from "../db/prisma.js";

export async function createABlog(title: string, content: string, userId: number){
    const newBlog = await prisma.blog.create({
        data: {
            title,
            content,
            userId
        }
    });
    return newBlog;
}

export async function findAllBlogs(userId: number){
    const blogs = await prisma.blog.findMany({
        where: {
            userId
        },
        orderBy: {
            createdAt: 'desc'
        }
    });
    return blogs;
}

export async function findBlogById(
    blogId: number,
    userId: number
) {
    const blog = await prisma.blog.findFirst({
        where: {
            id: blogId,
            userId
        }
    });

    return blog;
}


export async function updateBlogById(
    blogId: number,
    userId: number,
    input: {
        title?: string;
        content?: string;
    }
) {
    const result = await prisma.blog.updateMany({
        where: {
            id: blogId,
            userId
        },
        data: input
    });

    if (result.count === 0) {
        return null;
    }

    return prisma.blog.findFirst({
        where: {
            id: blogId,
            userId
        }
    });
}


export async function deleteBlogById(
    blogId: number,
    userId: number
) {
    const result = await prisma.blog.deleteMany({
        where: {
            id: blogId,
            userId: userId
        }
    });

    return result.count > 0;
}
