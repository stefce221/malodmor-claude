import { onRequest } from "firebase-functions/v2/https";
import * as logger from "firebase-functions/logger";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import { db, formatDoc } from "../firebase";
import { User } from "../types";

dotenv.config();
const JWT_SECRET = process.env.JWT_SECRET ?? "default_secret";

export const login = onRequest(
  { cors: true },
  async (request: any, response: any) => {
    // This is your authenticateUser logic
    if (request.method !== "POST")
      return response.status(405).send("Method Not Allowed");

    logger.info("Executing native login function", { body: request.body });
    const { email, password } = request.body;
    if (!email || !password)
      return response.status(400).send("Email and password required.");

    try {
      const userQuery = await db
        .collection("users")
        .where("email", "==", email)
        .limit(1)
        .get();
      if (userQuery.empty) {
        return response.status(401).json({ message: "Invalid credentials" });
      }

      const user = formatDoc<User>(userQuery.docs[0]);
      if (user.password && (await bcrypt.compare(password, user.password))) {
        const token = jwt.sign(
          { userId: user.id, roles: user.roles },
          JWT_SECRET,
          { expiresIn: "24h" }
        );
        response.status(200).json({ token });
      } else {
        response.status(401).json({ message: "Invalid credentials" });
      }
    } catch (error) {
      logger.error("Error during authentication:", error);
      response.status(500).send("Internal Server Error");
    }
  }
);

export const verifyToken = onRequest(
  { cors: true },
  (request: any, response: any) => {
    // This is your original verifyToken logic
    const bearerHeader = request.headers["authorization"];
    if (bearerHeader) {
      const bearerToken = bearerHeader.split(" ")[1];
      jwt.verify(bearerToken, JWT_SECRET, (err: any, authData: any) => {
        if (err) return response.sendStatus(403);
        return response.status(200).json(authData);
      });
    } else {
      return response.sendStatus(403);
    }
  }
);
