import "dotenv/config";
import app from "./app.js";
import { connectDB } from "./config/db.js";
try {
  if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET is required");
  await connectDB();
  const port = process.env.PORT || 5001;
  app.listen(port, () =>
    console.log(`API listening on http://localhost:${port}`),
  );
} catch (e) {
  console.error("Startup failed:", e.message);
  process.exit(1);
}
