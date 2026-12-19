import "dotenv/config";
import express from "express";
import type { NextFunction, Request, Response } from "express";
import Jwt from "jsonwebtoken";
import { connectDB, ContentModel, LinkModel, TagsModel, UserModel } from "./db.js";
import { JWT_PASSWORD } from "./config.js";
import { UserMiddleware } from "./middleware.js";
import type { AuthRequest } from "./middleware.js";
import { random } from "./utils.js";
import cors from "cors";
import mongoose from "mongoose";

const app = express();
app.use(express.json());
app.use(cors());

app.get("/", (_req, res) => {
    res.json({ status: "ok" });
});

app.use(async (_req, res, next) => {
    try {
        await connectDB();
        next();
    } catch (err) {
        console.error("Database connection error:", err);
        res.status(500).json({ msg: "Database connection failed" });
    }
});

app.post("/api/v1/signup", async (req, res) => {
    const username = req.body?.username;
    const password = req.body?.password;

    if (typeof username !== "string" || !username.trim() || typeof password !== "string" || !password) {
        res.status(400).json({
            msg: "Username and password are required"
        });
        return;
    }

    try {
        await UserModel.create({
            username: username.trim(),
            password
        });

        res.json({
            msg: "user is signed up"
        });
    } catch (e: unknown) {
        if (typeof e === "object" && e !== null && "code" in e && e.code === 11000) {
            res.status(411).json({
                msg: "User already exists"
            });
            return;
        }
        console.error("Signup error:", e);
        res.status(500).json({
            msg: "Internal server error"
        });
    }
});

app.post("/api/v1/signin", async (req, res) => {
    const username = req.body?.username;
    const password = req.body?.password;

    if (typeof username !== "string" || !username.trim() || typeof password !== "string" || !password) {
        res.status(400).json({
            msg: "Username and password are required"
        });
        return;
    }

    const existinguser = await UserModel.findOne({
        username: username.trim(),
        password
    });

    if (existinguser) {
        const token = Jwt.sign({
            id: existinguser._id.toString(),
        }, JWT_PASSWORD);

        res.json({
            token
        });
    } else {
        res.status(403).json({
            msg: "Incorrect Credentials"
        });
    }
});

app.post("/api/v1/content", UserMiddleware, async (req: AuthRequest, res) => {
    const link = req.body?.link;
    const type = req.body?.type;
    const title = req.body?.title;
    const tags = req.body?.tags;

    if (!["youtube", "twitter", "document", "link"].includes(type)) {
        res.status(400).json({ msg: "Invalid content type" });
        return;
    }

    if (!req.userId) {
        res.status(403).json({ msg: "You are not logged in" });
        return;
    }

    const tagIds: mongoose.Types.ObjectId[] = [];
    if (tags && Array.isArray(tags)) {
        for (const tagTitle of tags) {
            if (typeof tagTitle !== "string" || !tagTitle.trim()) {
                continue;
            }
            const normalizedTitle = tagTitle.trim();
            let tag = await TagsModel.findOne({ title: normalizedTitle });
            if (!tag) {
                tag = await TagsModel.create({ title: normalizedTitle });
            }
            tagIds.push(tag._id);
        }
    }

    await ContentModel.create({
        link,
        type,
        title,
        tags: tagIds,
        userId: req.userId
    });

    res.json({
        msg: "Content is added",
    });
});

app.get("/api/v1/content", UserMiddleware, async (req: AuthRequest, res) => {
    if (!req.userId) {
        res.status(403).json({ msg: "You are not logged in" });
        return;
    }

    const content = await ContentModel.find({
        userId: req.userId
    }).populate("userId", "username").populate("tags", "title");

    res.json({
        content
    });
});

app.get("/api/v1/tags", async (_req, res) => {
    const tags = await TagsModel.find({});
    res.json({ tags });
});

app.delete("/api/v1/content", UserMiddleware, async (req: AuthRequest, res) => {
    const ContentId = req.body?.ContentId;

    if (!ContentId || !mongoose.isValidObjectId(ContentId)) {
        res.status(400).json({
            msg: "Invalid ContentId"
        });
        return;
    }

    if (!req.userId) {
        res.status(403).json({ msg: "You are not logged in" });
        return;
    }

    const result = await ContentModel.deleteOne({
        _id: ContentId,
        userId: req.userId
    });

    if (result.deletedCount === 0) {
        res.status(404).json({
            msg: "The content was not found or not owned by the user"
        });
        return;
    }

    res.json({
        msg: "Content Was Deleted"
    });
});

app.post("/api/v1/brain/share", UserMiddleware, async (req: AuthRequest, res) => {
    const share = req.body?.share;

    if (!req.userId) {
        res.status(403).json({ msg: "You are not logged in" });
        return;
    }

    if (share) {
        const existingLink = await LinkModel.findOne({
            userId: req.userId
        });
        if (existingLink) {
            res.json({
                hash: existingLink.hash
            });
            return;
        }
        const hash = random(10);
        await LinkModel.create({
            userId: req.userId,
            hash
        });
        res.json({
            hash
        });
    } else {
        await LinkModel.deleteOne({
            userId: req.userId
        });
        res.json({
            msg: "Remove Link"
        });
    }
});

app.get("/api/v1/brain/:shareLink", async (req, res) => {
    const hash = req.params.shareLink;

    const link = await LinkModel.findOne({
        hash
    });

    if (!link) {
        res.status(411).json({
            msg: "Sorry incorrect input"
        });
        return;
    }

    const content = await ContentModel.find({
        userId: link.userId
    });

    const user = await UserModel.findOne({
        _id: link.userId
    });

    if (!user) {
        res.status(411).json({
            msg: "user not found this error should ideally not happen"
        });
        return;
    }

    res.json({
        username: user.username,
        content
    });
});

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    console.error("Unhandled error:", err);
    res.status(500).json({
        msg: "Internal server error"
    });
});

const PORT = Number(process.env.PORT) || 3000;
if (!process.env.VERCEL) {
    app.listen(PORT, () => {
        console.log(`Server listening on port ${PORT}`);
    });
}

export default app;