import "dotenv/config";
const jwtPassword = process.env.JWT_PASSWORD;
if (!jwtPassword) {
    throw new Error("JWT_PASSWORD environment variable is not set");
}
export const JWT_PASSWORD = jwtPassword;
//# sourceMappingURL=config.js.map