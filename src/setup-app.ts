import express, { Express } from "express";
import { testingRouter } from "./api/testing/routes/testing.router";
import { videoRouter } from "./api/videos/routes/videos.router";

export const setupApp = (app: Express) => {
  app.use(express.json()); // middleware для парсинга JSON в теле запроса

  // routes for autotests and local run
  app.use("/testing", testingRouter);
  app.use("/videos", videoRouter);
  app.use("/api/testing", testingRouter);
  app.use("/api/videos", videoRouter);

  // routes from swagger
  app.use("/hometask_01/api/testing", testingRouter);
  app.use("/hometask_01/api/videos", videoRouter);
 
  // route main and healt-check
  app.get("/", (req, res) => {
    res.status(200).send("Hello world!");
  });

  return app;
};