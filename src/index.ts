import express from "express";
import { setupApp } from "./setup-app";
 
// создание приложения
const app = express();
setupApp(app);
 
// порт приложения
const PORT = process.env.PORT || 5001;
 
// запуск приложения
app.listen(PORT, () => {
  const url = `http://localhost:${PORT}`;
  console.log(`Server is running on port ${PORT}`);
  console.log(url);
});