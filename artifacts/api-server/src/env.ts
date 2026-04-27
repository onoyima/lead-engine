import dotenv from "dotenv";
import path from "path";

dotenv.config();
// Search up for .env if not found (for workspace support)
dotenv.config({ path: path.resolve(process.cwd(), "..", "..", ".env") });
