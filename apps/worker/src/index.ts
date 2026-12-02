import express from "express";
import { startWorker } from "./helpers/worker";

const app = express();
app.use(express.json());

app.post("/api/v1/push/message", startWorker)

const PORT = process.env.PORT || 3005;

app.listen(PORT, () => {
    console.log(`Worker server is listening at PORT: ${PORT}`)
})