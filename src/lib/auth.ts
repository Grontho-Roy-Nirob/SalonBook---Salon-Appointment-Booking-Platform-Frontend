import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";

const client = new MongoClient(process.env.MONGODB_URI as string);
const db = client.db(process.env.MONGODB_DB as string);

export const auth = betterAuth({
  database: mongodbAdapter(db, { client }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    },
  },
  user: {
    additionalFields: {
      role: { type: "string", defaultValue: "customer", input: false },
      phoneNumber: { type: "string", required: false, fieldName: "phone" },
    },
  },
  databaseHooks: {
    session: {
      create: {
        after: async (session, context) => {
          const cookies = context?.request?.headers.get("cookie") ?? "";
          const image = cookies.split("sb_pending_image=")[1]?.split(";")[0];
          if (!image) return;

          await context?.context.internalAdapter.updateUser(session.userId, {
            image,
          });
        },
      },
    },
  },
});
