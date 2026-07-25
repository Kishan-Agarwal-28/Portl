import { createEnv } from "@t3-oss/env-core";
import * as z from "zod";

export const env = createEnv({
    server:{
        ENV: z.enum(["development", "production", "test"]).default("development"),
        LOG_LEVEL:z.string().default("debug"),
        PORT:z.coerce.number().default(3000),
        DATABASE_URL:z.string().default(""),
        BETTER_AUTH_URL:z.string().default(""),
        GOOGLE_CLIENT_ID:z.string().default(""),
        GOOGLE_CLIENT_SECRET:z.string().default(""),
        GITHUB_CLIENT_ID:z.string().default(""),
        GITHUB_CLIENT_SECRET:z.string().default(""),
        CLIENT_ORIGIN:z.string().default("http://localhost:3000"),
        RESEND_API_KEY:z.string().default(""),
        QSTASH_URL:z.string().default(""),
        QSTASH_TOKEN:z.string().default(""),
        QSTASH_CURRENT_SIGNING_KEY:z.string().default(""),
        QSTASH_NEXT_SIGNING_KEY:z.string().default(""),
    },
    runtimeEnv: {
        ENV: process.env.ENV,
        PORT:process.env.PORT,
        LOG_LEVEL:process.env.LOG_LEVEL,
        DATABASE_URL:process.env.DATABASE_URL,
        BETTER_AUTH_URL:process.env.BETTER_AUTH_URL,
        GOOGLE_CLIENT_ID:process.env.GOOGLE_CLIENT_ID,
        GOOGLE_CLIENT_SECRET:process.env.GOOGLE_CLIENT_SECRET,
        GITHUB_CLIENT_ID:process.env.GITHUB_CLIENT_ID,
        GITHUB_CLIENT_SECRET:process.env.GITHUB_CLIENT_SECRET,
        CLIENT_ORIGIN:process.env.CLIENT_ORIGIN,
        RESEND_API_KEY:process.env.RESEND_API_KEY,
        QSTASH_URL:process.env.QSTASH_URL,
        QSTASH_TOKEN:process.env.QSTASH_TOKEN,
        QSTASH_CURRENT_SIGNING_KEY:process.env.QSTASH_CURRENT_SIGNING_KEY,
        QSTASH_NEXT_SIGNING_KEY:process.env.QSTASH_NEXT_SIGNING_KEY,
    }
})