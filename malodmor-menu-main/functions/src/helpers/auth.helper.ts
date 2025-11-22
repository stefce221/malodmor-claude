import * as jwt from "jsonwebtoken";
// import { CallableRequest } from "firebase-functions/v2/https";
import { HttpsError } from "firebase-functions/v2/https";
import dotenv from "dotenv";

dotenv.config();
const JWT_SECRET = process.env.JWT_SECRET ?? "default_secret";

interface AuthData {
  userId: string;
  roles: string[];
  iat: number;
  exp: number;
}

/**
 * Verifies the JWT from an HTTPS request's Authorization header.
 * Throws an HttpsError if authentication fails.
 * @param request The HTTPS request object.
 * @returns The decoded authentication data.
 */
export const verifyAuth = (request: any): AuthData => {
  const bearerHeader = request.headers["authorization"];
  if (!bearerHeader) {
    throw new HttpsError(
      "unauthenticated",
      "No authentication token provided."
    );
  }

  const token = bearerHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as AuthData;
    return decoded;
  } catch (error) {
    throw new HttpsError("unauthenticated", "Invalid or expired token.");
  }
};

/**
 * Verifies that the authenticated user has the 'Admin' role.
 * Throws an HttpsError if authorization fails.
 * @param authData The decoded authentication data from verifyAuth.
 */
export const requireAdmin = (authData: AuthData): void => {
  if (!authData.roles || !authData.roles.includes("Admin")) {
    throw new HttpsError("permission-denied", "Admin role required.");
  }
};
