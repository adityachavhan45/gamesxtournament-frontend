import type { User } from "../types";

/**
 * Admin accounts now live in the MySQL backend (backend/seed.js, login at /admin/login).
 * Players sign up at /register and log in at /login (still in-memory until the player API is built).
 */
export const mockUsers: User[] = [];

/** Login passwords keyed by user id (players registered in this browser session). */
export const mockPasswords: Record<string, string> = {};
