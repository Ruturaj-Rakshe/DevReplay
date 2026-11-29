import {prisma} from "../db/prisma.js";
import type {CreateUserInputToStoreInDatabase, User} from "../types/auth.types.js";

export async function findUserByEmail(emailTryingToFind: string){
    const user = await prisma.user.findUnique({
        where: {
            email: emailTryingToFind
        }
    })

    return user;
}

export async function findUserByUsername(username: string) {
    const user = await prisma.user.findUnique({
        where: {
            username: username
        }
    });

    return user;
}

export async function createUserInDatabase(input: CreateUserInputToStoreInDatabase): Promise<User>{
    const createdUser = await prisma.user.create({
        data: {
            username: input.username,
            email: input.email,
            passwordHash: input.passwordHash
        },
        select: {
            userid: true,
            username: true,
            email: true,
            createdAt: true
        }
    })

    return createdUser;
}

export async function findUserOrFindMeBasically(userId: number) {
    return prisma.user.findUnique({
        where: {
            userid: userId
        },
        select: {
            userid: true,
            username: true,
            email: true,
            createdAt: true
        }
    })
}