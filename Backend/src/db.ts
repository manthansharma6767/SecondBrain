import "dotenv/config";
import mongoose from "mongoose";
import dns from "node:dns";

const dnsServers = process.env.DNS_SERVERS
  ?.split(",")
  .map((server) => server.trim())
  .filter(Boolean);

if (dnsServers && dnsServers.length > 0) {
  dns.setServers(dnsServers);
}

export async function connectDB() {
  const dbUrl = process.env.DATABASE_URL;

  if (!dbUrl) {
    throw new Error("DATABASE_URL is required");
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

const contentMongooseSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, minlength: 1, maxlength: 120 },
    link: { type: String, required: true, trim: true },
    type: {
      type: String,
      enum: ["image", "video", "article", "audio"],
      required: true,
    },
    description: { type: String, trim: true, maxlength: 1000, default: "" },
    tags: [{ type: String, trim: true, minlength: 2, maxlength: 30 }],
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true },
);

export const ContentModel = mongoose.model("Content", contentMongooseSchema);
