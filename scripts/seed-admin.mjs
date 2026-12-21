// Creates the first Admin account (or promotes it if it already exists).
// Run:  node --env-file=.env.local scripts/seed-admin.mjs
import { MongoClient } from "mongodb";

const { ADMIN_NAME = "CaterPro Admin", ADMIN_EMAIL, ADMIN_PASSWORD, SEED_APP_URL, MONGODB_URI } = process.env;

if (!ADMIN_EMAIL || !ADMIN_PASSWORD || !SEED_APP_URL || !MONGODB_URI) {
  console.error("Missing ADMIN_EMAIL, ADMIN_PASSWORD, SEED_APP_URL or MONGODB_URI in .env.local");
  process.exit(1);
}

const appUrl = SEED_APP_URL.replace(/\/+$/, "");

// Step 1: register the account through the app's own sign-up (so the password is hashed correctly)
const response = await fetch(`${appUrl}/api/auth/sign-up/email`, {
  method: "POST",
  headers: { "Content-Type": "application/json", Origin: appUrl },
  body: JSON.stringify({ name: ADMIN_NAME, email: ADMIN_EMAIL, password: ADMIN_PASSWORD }),
});

if (response.ok) {
  console.log("Account created.");
} else {
  const body = await response.json().catch(() => ({}));
  console.log(`Sign-up skipped: ${body.message || response.status} (this is fine if the admin already exists)`);
}

// Step 2: give that account the admin role directly in the database
const client = new MongoClient(MONGODB_URI);
try {
  await client.connect();
  const result = await client
    .db()
    .collection("user")
    .updateOne({ email: ADMIN_EMAIL.toLowerCase() }, { $set: { role: "admin", isActive: true, emailVerified: true } });

  if (result.matchedCount === 0) {
    console.error("Admin account was not found. Check that sign-up worked and SEED_APP_URL is correct.");
    process.exitCode = 1;
  } else {
    console.log(`Done. ${ADMIN_EMAIL} is now an admin.`);
  }
} finally {
  await client.close();
}
