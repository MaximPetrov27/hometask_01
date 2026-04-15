import { Video } from "../api/videos/types/video";

export const db = {
  videos: [] as Video[],
};

export function clearDatabase() {
  db.videos.length = 0;
}