import express, { type Request, type Response } from "express";
import { startWorker } from "./helpers/worker";

const app = express();

app.get("/api/v1/push/message", startWorker)

const PORT = process.env.PORT || 3005;

app.listen(PORT, () => {
    console.log(`Server is listening at PORT: ${PORT}`)
})