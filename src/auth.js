import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";

export function createAuth(client, db) {
  return betterAuth({
    database: mongodbAdapter(db, {
      client,
    }),
    baseURL: process.env.BETTER_AUTH_URL || "http://localhost:5000",
    basePath: "/auth",
    trustedOrigins: [
      "http://localhost:5000",
      "http://localhost:3000",
    ],
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 6,
      additionalFields: {
        role: {
          type: "string",
          required: true,
          defaultValue: "user",
          input: true,
        },
        sellerStatus: {
          type: "string",
          required: false,
          defaultValue: "pending",
          input: false,
        },
        profileImage: {
          type: "string",
          required: false,
          input: true,
        },
        businessName: {
          type: "string",
          required: false,
          input: true,
        },
        businessDescription: {
          type: "string",
          required: false,
          input: true,
        },
      },
    },
    account: {
      additionalFields: {
        role: {
          type: "string",
          required: false,
          input: true,
        },
      },
    },
    session: {
      expiresIn: 60 * 60 * 24 * 7,
      updateAge: 60 * 60 * 24,
    },
    socialProviders: process.env.GOOGLE_CLIENT_ID
      ? {
          google: {
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
          },
        }
      : undefined,
  });
}
