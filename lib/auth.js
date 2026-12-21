import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { createAuthMiddleware, APIError } from "better-auth/api";
import { jwt } from "better-auth/plugins";
import { nextCookies } from "better-auth/next-js";
import { db } from "./mongodb";

// Password rule enforced on the server: 8+ characters with an uppercase letter, a lowercase letter and a number.
const strongPassword = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,64}$/;

// Remove any "/" at the end of an address so it always matches exactly.
function cleanUrl(url) {
  return url ? url.replace(/\/+$/, "") : null;
}

const siteUrl = cleanUrl(process.env.BETTER_AUTH_URL);

// Websites allowed to send login/register requests. Vercel fills in its own addresses automatically.
const trustedOrigins = [
  siteUrl,
  process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : null,
  process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : null,
  "http://localhost:3000",
].filter(Boolean);

export const auth = betterAuth({
  database: mongodbAdapter(db),
  baseURL: siteUrl || undefined,
  secret: process.env.BETTER_AUTH_SECRET,
  trustedOrigins,

  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    maxPasswordLength: 64,
  },

  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    },
  },

  user: {
    additionalFields: {
      // input: false means a user can NEVER set their own role or status from the browser.
      role: { type: "string", defaultValue: "customer", input: false },
      isActive: { type: "boolean", defaultValue: true, input: false },
      phone: { type: "string", required: false },
    },
  },

  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path === "/sign-up/email") {
        const password = ctx.body?.password || "";
        if (!strongPassword.test(password)) {
          throw new APIError("BAD_REQUEST", {
            message: "Password must be 8+ characters with an uppercase letter, a lowercase letter and a number.",
          });
        }
      }
    }),
  },

  plugins: [
    // Creates the JWT that the Express server verifies (RS256 so a standard library can verify it).
    jwt({
      jwks: { keyPairConfig: { alg: "RS256", modulusLength: 2048 } },
      jwt: {
        expirationTime: "15m",
        definePayload: ({ user }) => ({
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        }),
      },
    }),
    nextCookies(),
  ],
});
