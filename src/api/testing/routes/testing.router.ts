import { Router } from "express";
import { clearDatabase } from "../../../db/in-memory.db";

export const testingRouter = Router();

testingRouter.delete("/all-data", (_req, res) => {
  clearDatabase();
  res.sendStatus(204);
});
