import express from 'express'
import z from 'zod'
import jwt from 'jsonwebtoken'
import bcrypt from "bcrypt";
import mongoose from 'mongoose';
import { ContentModel, Link, User } from './db.js';
import { connectDB } from './db.js';
import { userMiddleware } from './middleware.js';
import { randomBytes } from "node:crypto";
const app = express();
app.use(express.json())

app.use((req, res, next) => {
  const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173";
  res.header("Access-Control-Allow-Origin", frontendUrl);
  res.header("Access-Control-Allow-Headers", "Content-Type, token");
  res.header("Access-Control-Allow-Methods", "GET, POST, DELETE, OPTIONS");

  if (req.method === "OPTIONS") {
    res.sendStatus(204);
    return;
  }

  next();
});


async function startServer() {
  await connectDB();
  const port = Number(process.env.PORT) || 3000;
  app.listen(port, () => {
    console.log(`Server listening on port ${port}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});


app.post("/api/signin", async (req, res) => {
  const result = z
    .object({
      username: z.string().min(3).max(10),
      password: z.string().min(3).max(20),
    })
    .safeParse(req.body);

  if (!result.success) {
    return res.status(400).json({
      message: "Invalid Inputs",
    });
  }

  const { username, password } = result.data;

  try {
    const userExists = await User.findOne({ username });
    if (!userExists) {
      return res.status(401).json({ message: "Invalid Credentials" });
    }

    const isMatch = await bcrypt.compare(password, userExists.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid Credentials" });
    }

    const token = jwt.sign({ userId: userExists._id.toString() }, process.env.JWT_SECRET as string)

    return res.status(200).json({ message: "Signed in", token });
  } catch (err) {
    return res.status(500).json({ message: "Internal server error" });
  }
});


app.post("/api/signup", async (req, res) => {
  const result = z.object(
    {
      username: z.string().min(3).max(10),
      password: z.string().min(3).max(20)
    }
  ).safeParse(req.body);

  if (!result.success) {
    return res.status(403).json({
      message: "Invalid Inputs"
    })
  }

  const username = result.data.username;
  const password = result.data.password;

  const exsistUser = await User.findOne({ username })

  if (exsistUser) {
    return res.status(403).json({ message: "User is already threre bro" })
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  await User.create({
    username,
    password: hashedPassword
  })

  return res.status(200).json({ message: "User signed up successfully" });
})

app.post("/api/content", userMiddleware, async (req, res) => {
  const result = z.object(
    {
      title: z.string().min(3).max(20),
      link: z.string().url(),
      type: z.enum(["image", "video", "article", "audio"]),
      tags: z.array(z.string().min(3).max(20)).optional(),
    }
  ).safeParse(req.body);

  if (!result.success) {
    res.status(403).json({ message: "Invalid Inputs" })
    return;
  }

 const userId = (req as any).userId;

  await ContentModel.create({
    title: result.data.title,
    link: result.data.link,
    type: result.data.type,
    tags: result.data.tags ?? [],
    userId,
  });

  res.status(201).json({ message: "Content Added Successfully" })
})

app.get("/api/content", userMiddleware, async (req, res) => {
  const userId = (req as any).userId;
  const content = await ContentModel.find({ userId })

  if (!content) {
    return res.status(403).json({ message: "No content found" })
  }

  res.status(200).json({ content })
})

app.delete("/api/content", userMiddleware, async (req, res) => {

  const userId = (req as any).userId; // usermiddleware 
  const deleted = await ContentModel.deleteMany({ userId });

  
  return res.status(200).json({
    message: deleted.deletedCount > 0 ? "content deleted" : "No content found",
  })

})


app.post("/api/brain/share", userMiddleware, async (req, res) => {
  try {
    const userId = (req as any).userId;

    let link = await Link.findOne({ userId });

    if (!link) {
      const hash = randomBytes(24).toString("hex");

      link = await Link.create({
        hash,
        userId,
      });
    }

    return res.status(200).json({
      shareLink: link.hash,
    });
  } catch (err) {
    console.error("Failed to create share link:", err);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
});


app.get("/api/brain/:shareLink", async (req, res) => {
  try {
    const shareLink = req.params.shareLink;

    const link = await Link.findOne({
      hash: shareLink,
    });

    if (!link) {
      return res.status(404).json({
        message: "Share link not found",
      });
    }

    const content = await ContentModel.find({
      userId: link.userId,
    });

    const user = await User.findById(link.userId);

    return res.status(200).json({
      content,
      username : user?.username,
    });
  } catch (err) {
    console.error("Failed to retrieve shared content:", err);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
});