import express from "express";
import apiRoutes from "./routers"

const app = express();
app.use(express.json());

app.use("/api/v1", apiRoutes)

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
    console.log(`Primary backend server is listening at PORT: ${PORT}`)
})