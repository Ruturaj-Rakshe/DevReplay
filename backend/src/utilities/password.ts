import * as argon2 from 'argon2';

export async function hashingAPassword(plainTextPassword: string): Promise<string> {
    const hashingThePassword = await argon2.hash(plainTextPassword, {
        type: argon2.argon2id,
        memoryCost: 19456,
        timeCost: 2,
        parallelism: 1,
    })
    return hashingThePassword;
}

export async function verifyingThePassword(plainTextPassword: string, hashedPassword: string): Promise<boolean> {
    const isPasswordValid = await argon2.verify(hashedPassword, plainTextPassword);
    return isPasswordValid;
}