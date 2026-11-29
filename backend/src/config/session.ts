import "dotenv/config";
import session from "express-session";
import connectPgSimple from "connect-pg-simple";

const PgSessionStore = connectPgSimple(session);

const sessionSecret = process.env.SESSION_SECRET;
const databaseUrl = process.env.DATABASE_URL;

if(!sessionSecret) throw new Error("SESSION_SECRET is not defined");

if(!databaseUrl) throw new Error("DATABASE_URL is not defined");

export const sessionMiddleware = session({
    store: new PgSessionStore({
        conString: databaseUrl,
        createTableIfMissing: true
    }),

    secret: sessionSecret,
    resave: false,
    saveUninitialized: false,

    cookie: {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 24*60*60*1000
    }
})

