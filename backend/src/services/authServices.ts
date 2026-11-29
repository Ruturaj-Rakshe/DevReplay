import { createUserInDatabase, findUserByEmail, findUserByUsername, findUserOrFindMeBasically } from "../repositories/userRepositories.js";
import type { CreateUserInputToStoreInDatabase, LoginUserInput, RegisterUserInputToPassItToTheController, User } from "../types/auth.types.js";
import { hashingAPassword, verifyingThePassword } from "../utilities/password.js";

export async function registerUser(input: RegisterUserInputToPassItToTheController): Promise<User>{

    const existingUserByEmail = await findUserByEmail(input.email);

    if(existingUserByEmail) throw new Error("Email is already registered");

    const existingUserByUser = await findUserByUsername(input.username);

    if(existingUserByUser) throw new Error("Username is already registered");

    const hashedPasswordByPassingItToAFunction = await hashingAPassword(input.password);
    
    const userData: CreateUserInputToStoreInDatabase = {
        username: input.username,
        email: input.email,
        passwordHash: hashedPasswordByPassingItToAFunction
    }

    const newUser = await createUserInDatabase(userData);

    return newUser;
}


export async function loginUser(input: LoginUserInput) {
    const user = await findUserByEmail(input.email);

    if(!user) throw new Error("Invalid email or password");

    const isPasswordValidOrNot = await verifyingThePassword(input.passwordPutByTheUser, user.passwordHash);

    if(!isPasswordValidOrNot) throw new Error("Invalid password");

     return {userid: user.userid,
            username: user.username,
            email: user.email,
            createdAt: user.createdAt
            };

}

export async function getCurrentUserOrAuthMe(userId: number){
    return findUserOrFindMeBasically(userId);
}

