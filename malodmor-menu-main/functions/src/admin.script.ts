// functions/src/admin.script.ts

import bcrypt from "bcryptjs";
import { initializeApp, cert } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import * as dotenv from "dotenv";

dotenv.config();

// Standard initialization. Nothing special here.
const serviceAccount = require("../serviceAccountKey.json");
initializeApp({
  credential: cert(serviceAccount),
});

const db = getFirestore();

// --- THIS IS THE KEY ---
// We are MANUALLY telling the db instance to use the emulator.
// This is the most direct and foolproof method.
console.log("Forcing connection to Firestore emulator at 127.0.0.1:8081");
db.settings({
  host: "127.0.0.1:8081",
  ssl: false,
});

export async function createAdminUser() {
  console.log("Running createAdminUser script...");
  const users = db.collection("users");

  const email = process.env.ADMIN_EMAIL ?? "admin@example.com";
  const existingAdminQuery = await users.where("email", "==", email).get();

  if (existingAdminQuery.empty) {
    console.log(`User '${email}' not found. Creating...`);
    const plainTextPassword = process.env.ADMIN_PASSWORD ?? "password";
    const saltRounds = 10;
    const password = await bcrypt.hash(plainTextPassword, saltRounds);

    const result = await users.add({ email, password, roles: ["Admin"] });
    console.log(
      `SUCCESS: Admin user created with email '${email}' and ID ${result.id}`
    );
  } else {
    console.log(`Admin user with email '${email}' already exists.`);
  }
}

// Wrap in a main function to use async/await
async function main() {
  try {
    await createAdminUser();
    console.log("Script finished successfully.");
  } catch (error) {
    console.error("Script failed with an error:", error);
  }
}

// Run the main function
main();
