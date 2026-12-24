import "dotenv/config";
import mongoose from "mongoose";
import dns from "node:dns"

dns.setServers(["8.8.8.8", "1.1.1.1"]);

                                                          
export async function connectDB() {
  const dbUrl = process.env.DATABASE_URL;

  if (!dbUrl) {
    throw new Error("DATABASE_URL is missing in .env");
  }

  await mongoose.connect(dbUrl);
  console.log("Connected to database");
}

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true, minlength: 3, maxlength: 10 },
  password: { type: String, required: true },
});

export const User = mongoose.model("User", userSchema);

const tagSchema = new mongoose.Schema({
  title: { type: String, required: true, unique: true },
});

export const Tag = mongoose.model("Tag", tagSchema);

const linkSchema = new mongoose.Schema({
  hash: { type: String, required: true, unique: true },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    unique: true,
  },
});

export const Link = mongoose.model("Link", linkSchema);

const contentMongooseSchema = new mongoose.Schema({
  title: { type: String, required: true, minlength: 3, maxlength: 20 },
  link: { type: String, required: true },
  type: {
    type: String,
    enum: ["image", "video", "article", "audio"],
    required: true,
  },
  tags: [{ type: String, minlength: 3, maxlength: 20 }],
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
});

export const ContentModel = mongoose.model("Content", contentMongooseSchema);
