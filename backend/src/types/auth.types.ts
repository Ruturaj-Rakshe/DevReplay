export interface User {
    userid: number;
    username: string;
    email: string;
}

export interface RegisterUserInputToPassItToTheController {
    username: string;
    email: string;
    password: string;
}

export interface CreateUserInputToStoreInDatabase {
    username: string;
    email: string;
    passwordHash: string;
}

export interface LoginUserInput {
    email: string;
    passwordPutByTheUser: string;
}

