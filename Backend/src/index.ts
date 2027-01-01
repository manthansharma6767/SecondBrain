import express from 'express'
import type { NextFunction, Request, Response } from 'express'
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
  const frontendUrl = (process.env.FRONTEND_URL?.trim() || "http://localhost:5173")
    .replace(/\/+$/, "");
  res.header("Access-Control-Allow-Origin", frontendUrl);
  res.header("Vary", "Origin");
  res.header("Access-Control-Allow-Headers", "Content-Type, token");
  res.header("Access-Control-Allow-Methods", "GET, POST, DELETE, OPTIONS");

  if (req.method === "OPTIONS") {
    res.sendStatus(204);
    return;
  }

  next();
});

app.get("/health", (_req, res) => {
  const databaseConnected = mongoose.connection.readyState === 1;
  return res.status(databaseConnected ? 200 : 503).json({
    status: databaseConnected ? "ok" : "unavailable",
    database: databaseConnected ? "connected" : "disconnected",
  });
});

const contentTypes = ["image", "video", "article", "audio"] as const;

const createContentSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(120, "Title must be 120 characters or fewer"),
  link: z.string().trim().url("Link must be a valid URL"),
  type: z.enum(contentTypes),
  description: z.string().trim().max(1000, "Description must be 1000 characters or fewer").optional(),
  tags: z.array(z.string()).max(20).optional(),
});

const tagListSchema = z
  .array(z.string().min(2, "Each tag must be at least 2 characters").max(30, "Each tag must be 30 characters or fewer"))
  .max(10, "You can add up to 10 tags");

function normalizeTags(tags: string[] | undefined): string[] {
  if (!tags) {
    return [];
  }

  return [
    ...new Set(
      tags
        .map((tag) => tag.trim().replace(/^#+/, "").trim().toLowerCase())
        .filter((tag) => tag.length > 0),
    ),
  ];
}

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

    const token = jwt.sign(
      { userId: userExists._id.toString() },
      process.env.JWT_SECRET as string,
      { expiresIn: "7d" },
    )

    return res.status(200).json({ message: "Signed in", token });
  } catch (err) {
    console.error("Failed to sign in:", err);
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
    return res.status(400).json({
      message: "Username must be 3-10 characters and password must be 3-20 characters"
    })
  }

  const username = result.data.username;
  const password = result.data.password;

  try {
    const exsistUser = await User.findOne({ username })

    if (exsistUser) {
      return res.status(409).json({ message: "Username is already taken" })
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await User.create({
      username,
      password: hashedPassword
    })

    return res.status(201).json({ message: "User signed up successfully" });
  } catch (err) {
    console.error("Failed to sign up:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
})

app.get("/api/me", userMiddleware, async (req, res) => {
  const userId = (req as any).userId;

  const user = await User.findById(userId).select("username");
  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  return res.status(200).json({ username: user.username });
});

app.post("/api/content", userMiddleware, async (req, res) => {
  const result = createContentSchema.safeParse(req.body);

  if (!result.success) {
    return res.status(400).json({
      message: result.error.issues[0]?.message ?? "Invalid Inputs",
    });
  }

  const parsedTags = tagListSchema.safeParse(normalizeTags(result.data.tags));
  if (!parsedTags.success) {
    return res.status(400).json({
      message: parsedTags.error.issues[0]?.message ?? "Invalid tags",
    });
  }

  const userId = (req as any).userId;

  const content = await ContentModel.create({
    title: result.data.title,
    link: result.data.link,
    type: result.data.type,
    description: result.data.description ?? "",
    tags: parsedTags.data,
    userId,
  });

  return res.status(201).json({ message: "Content Added Successfully", content });
})

app.get("/api/content", userMiddleware, async (req, res) => {
  const userId = (req as any).userId;
  const content = await ContentModel.find({ userId }).sort({ createdAt: -1 });

  return res.status(200).json({ content });
})

app.delete("/api/content/:id", userMiddleware, async (req, res) => {
  const userId = (req as any).userId;
  const id = req.params.id;

  if (!id || !mongoose.isValidObjectId(id)) {
    return res.status(400).json({ message: "Invalid content id" });
  }

  const deleted = await ContentModel.findOneAndDelete({ _id: id, userId });

  if (!deleted) {
    return res.status(404).json({ message: "Content not found" });
  }

  return res.status(200).json({ message: "Content deleted", id });
})

app.delete("/api/content", userMiddleware, async (req, res) => {
  const userId = (req as any).userId; // usermiddleware
  const deleted = await ContentModel.deleteMany({ userId });

  return res.status(200).json({
    message: deleted.deletedCount > 0 ? "content deleted" : "No content found",
    deletedCount: deleted.deletedCount,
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
    }).sort({ createdAt: -1 });

    const user = await User.findById(link.userId).select("username");

    return res.status(200).json({
      content,
      username: user?.username,
    });
  } catch (err) {
    console.error("Failed to retrieve shared content:", err);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
});

app.post("/api/brain/:shareLink/import", userMiddleware, async (req, res) => {
  try {
    const userId = (req as any).userId;
    const shareLink = req.params.shareLink;
    if (!shareLink) {
      return res.status(404).json({ message: "Share link not found" });
    }

    const link = await Link.findOne({ hash: shareLink });
    if (!link) {
      return res.status(404).json({ message: "Share link not found" });
    }

    if (link.userId.toString() === userId) {
      return res.status(400).json({ message: "You cannot import your own shared brain" });
    }

    const ownerContent = await ContentModel.find({ userId: link.userId }).sort({ createdAt: -1 });
    if (ownerContent.length === 0) {
      return res.status(200).json({ message: "Nothing to import yet", importedCount: 0 });
    }

    const existingContent = await ContentModel.find({ userId }).select("link");
    const existingLinks = new Set(existingContent.map((item) => item.link));

    const newItems = ownerContent
      .filter((item) => !existingLinks.has(item.link))
      .map((item) => {
        existingLinks.add(item.link);
        return {
          title: item.title,
          link: item.link,
          type: item.type,
          description: item.description ?? "",
          tags: item.tags ?? [],
          userId,
        };
      });

    if (newItems.length > 0) {
      await ContentModel.insertMany(newItems);
    }

    const importedCount = newItems.length;
    return res.status(200).json({
      message: importedCount > 0
        ? `Imported ${importedCount} ${importedCount === 1 ? "item" : "items"} into your Second Brain`
        : "All shared items are already in your Second Brain",
      importedCount,
    });
  } catch (err) {
    console.error("Failed to import shared content:", err);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
});

app.use((_req, res) => {
  return res.status(404).json({ message: "Route not found" });
});

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof SyntaxError && "body" in err) {
    return res.status(400).json({ message: "Invalid JSON body" });
  }

  console.error("Unhandled error:", err);
  return res.status(500).json({ message: "Internal server error" });
});

async function startServer() {
  if (!process.env.JWT_SECRET?.trim()) {
    throw new Error("JWT_SECRET is required");
  }

  if (process.env.NODE_ENV === "production" && !process.env.FRONTEND_URL?.trim()) {
    throw new Error("FRONTEND_URL is required in production");
  }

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
