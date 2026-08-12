import type { Role } from "./enums.js";

export interface JwtPayload {
  userId: string;
  role: Role;
}

export interface AuthUser {
  id: string;
  name: string | null;
  email: string;
  role: Role;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}
