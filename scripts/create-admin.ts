import { auth } from "@/lib/auth";
import { MongoClient } from "mongodb";

async function createAdmin() {
  const client = new MongoClient(process.env.MONGODB_URI!);

  try {
    await client.connect();

    const db = client.db(process.env.MONGODB_DB);
    const usersCollection = db.collection("user");

    const name = process.env.ADMIN_NAME!;
    const email = process.env.ADMIN_EMAIL!;
    const password = process.env.ADMIN_PASSWORD!;
    const phone = process.env.ADMIN_PHONE?.trim() ?? "";

    const image =
      "https://i.ibb.co/39nPtsX1/a-man-in-a-tan-shirt-posing-for-the-camera-free-photo.jpg";

    const existingUser = await usersCollection.findOne({ email });

    if (existingUser) {
      if (phone) {
        await usersCollection.updateOne({ email }, { $set: { phone } });
        console.log("Admin email already exists. Phone number updated.");
      } else {
        console.log("Admin email already exists.");
      }
      return;
    }

    const result = await auth.api.signUpEmail({
      body: {
        name,
        email,
        password,
        image,
      },
    });

    if (!result?.user) {
      throw new Error("Admin creation failed.");
    }

    await usersCollection.updateOne(
      { email },
      {
        $set: {
          role: "admin",
          isBlocked: false,
          image,
          phone,
        },
      }
    );

    console.log("Admin created successfully!");
  } catch (error) {
    console.error("Admin creation failed:", error);
    process.exitCode = 1;
  } finally {
    await client.close();
  }
}

createAdmin();