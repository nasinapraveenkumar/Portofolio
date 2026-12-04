import dotenv from "dotenv";
dotenv.config();

import { connectDatabase, disconnectDatabase } from "../config/database.js";
import { ensureSeeded } from "./seedData.js";

const run = async () => {
  try {
    await connectDatabase();
    const force = process.argv.includes("--force");
    await ensureSeeded({ force });
    console.log("Database seeding completed successfully.");
  } catch (err) {
    console.error("Database seeding failed:", err);
    process.exitCode = 1;
  } finally {
    await disconnectDatabase();
  }
};

run();
