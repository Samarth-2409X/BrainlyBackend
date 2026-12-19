import mongoose, { model, Schema } from "mongoose";
import "dotenv/config";
let connectionPromise = null;
export async function connectDB() {
    if (mongoose.connection.readyState === 1) {
        return;
    }
    const mongoUrl = process.env.MONGO_URL;
    if (!mongoUrl) {
        throw new Error("MONGO_URL environment variable is not set");
    }
    if (!connectionPromise) {
        connectionPromise = mongoose.connect(mongoUrl).catch((err) => {
            connectionPromise = null;
            throw err;
        });
    }
    await connectionPromise;
}
const UserSchema = new Schema({
    username: { type: String, unique: true, required: true },
    password: { type: String, required: true }
});
export const UserModel = model("User", UserSchema);
const ContentSchema = new Schema({
    title: String,
    link: String,
    tags: [{ type: Schema.Types.ObjectId, ref: "Tag" }],
    type: {
        type: String,
        enum: ["youtube", "twitter", "document", "link"],
        required: true
    },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true }
});
export const ContentModel = model("Content", ContentSchema);
const LinkSchema = new Schema({
    hash: String,
    userId: { type: mongoose.Types.ObjectId, ref: "User", required: true, unique: true }
});
export const LinkModel = model("Links", LinkSchema);
const TagSchema = new Schema({
    title: { type: String, required: true, unique: true }
});
export const TagsModel = model("Tag", TagSchema);
//# sourceMappingURL=db.js.map