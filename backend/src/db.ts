import { PrismaClient } from "@prisma/client";

// Standard PrismaClient — connects via DATABASE_URL env var (PostgreSQL on Supabase)
export const prisma = new PrismaClient();
