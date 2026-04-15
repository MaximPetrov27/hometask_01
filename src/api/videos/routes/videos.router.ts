import { Router, type Request, type Response } from "express";
import { db } from "../../../db/in-memory.db";
import { Resolutions, Video } from "../types/video";

export const videoRouter = Router();

videoRouter.get("/", (req, res) => {
  res.status(200).send(db.videos);
});

videoRouter.get(
  "/:id",
  (
    req: Request<{ id: string }, Video, {}, {}>,
    res: Response<Video>,
  ) => {
    const id = Number(req.params.id);
    const video = db.videos.find((v) => v.id === id);
    if (!video) {
      res.sendStatus(404);
      return;
    }
    res.status(200).send(video);
  },
);

videoRouter.put("/:id", (req, res) => {
  const id = Number(req.params.id);
  const video = db.videos.find((v) => v.id === id);
  if (!video) {
    res.sendStatus(404);
    return;
  }

  const { title, author, availableResolutions, canBeDownloaded, minAgeRestriction, publicationDate } =
    req.body;

  const errorsMessages: { message: string; field: string }[] = [];

  if (typeof title !== "string" || title.trim().length < 1 || title.length > 40) {
    errorsMessages.push({ message: "Invalid title", field: "title" });
  }

  if (typeof author !== "string" || author.trim().length < 1 || author.length > 20) {
    errorsMessages.push({ message: "Invalid author", field: "author" });
  }

  const allowedList = Object.values(Resolutions) as string[];
  let resolutionsOk = false;
  if (Array.isArray(availableResolutions) && availableResolutions.length >= 1) {
    resolutionsOk = true;
    for (const r of availableResolutions) {
      if (typeof r !== "string" || !allowedList.includes(r)) {
        resolutionsOk = false;
        break;
      }
    }
  }

  if (!resolutionsOk) {
    errorsMessages.push({ message: "Invalid resolutions", field: "availableResolutions" });
  }

  if (typeof canBeDownloaded !== "boolean") {
    errorsMessages.push({ message: "Invalid canBeDownloaded", field: "canBeDownloaded" });
  }

  const minAgeOk =
    minAgeRestriction === null ||
    (Number.isInteger(minAgeRestriction) && minAgeRestriction >= 1 && minAgeRestriction <= 18);
  if (!minAgeOk) {
    errorsMessages.push({ message: "Invalid minAgeRestriction", field: "minAgeRestriction" });
  }

  const publicationDateOk =
    typeof publicationDate === "string" && !Number.isNaN(Date.parse(publicationDate));
  if (!publicationDateOk) {
    errorsMessages.push({ message: "Invalid publicationDate", field: "publicationDate" });
  }

  if (errorsMessages.length > 0) {
    res.status(400).send({ errorsMessages });
    return;
  }

  video.title = title;
  video.author = author;
  video.availableResolutions = availableResolutions;
  video.canBeDownloaded = canBeDownloaded;
  video.minAgeRestriction = minAgeRestriction;
  video.publicationDate = new Date(publicationDate).toISOString();

  res.sendStatus(204);
});

videoRouter.post("/", (req, res) => {
  const { title, author, availableResolutions } = req.body;

  const errorsMessages: { message: string; field: string | null }[] = [];

  if (typeof title !== "string" || title.trim().length < 1 || title.length > 40) {
    errorsMessages.push({ message: "Invalid title", field: "title" });
  }

  if (typeof author !== "string" || author.trim().length < 1 || author.length > 20) {
    errorsMessages.push({ message: "Invalid author", field: "author" });
  }

  const allowedList = Object.values(Resolutions) as string[];

  let resolutionsOk = false;

  if (Array.isArray(availableResolutions) && availableResolutions.length >= 1) {
    resolutionsOk = true;
    for (const r of availableResolutions) {
      if (typeof r !== "string" || !allowedList.includes(r)) {
        resolutionsOk = false;
        break;
      }
    }
  }

  if (!resolutionsOk) {
    errorsMessages.push({ message: "Invalid resolutions", field: "availableResolutions" });
  }

  if (errorsMessages.length > 0) {
    return res.status(400).send({ errorsMessages });
  }

  const createdAt = new Date();
  const publicationDate = new Date(createdAt);
  publicationDate.setUTCDate(publicationDate.getUTCDate() + 1);
  const nextId = db.videos.length ? Math.max(...db.videos.map((v) => v.id)) + 1 : 1;

  const newVideo: Video = {
    id: nextId,
    title,
    author,
    canBeDownloaded: false,
    minAgeRestriction: null,
    createdAt: createdAt.toISOString(),
    publicationDate: publicationDate.toISOString(),
    availableResolutions,
  };

  db.videos.push(newVideo);
  res.status(201).send(newVideo);
});

videoRouter.delete("/:id", (req, res) => {
  const id = Number(req.params.id);
  const video = db.videos.find((v) => v.id === id);
  if (!video) {
    res.sendStatus(404);
    return;
  }
  db.videos = db.videos.filter((v) => v.id !== id);
  res.sendStatus(204);
});