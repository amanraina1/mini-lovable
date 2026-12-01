import express from "express";
import { prisma } from "@repo/db";

const app = express();

app.get("/", async (req, res) => {
    await prisma.user.create({
        data: {
            username: "aman",
            password: "helloworld",
            name: "Aman Raina"
        }
    });

    res.status(201).json({message: "User created succssfully"});
})

app.get("/users", async (req, res) => {

    const users = await prisma.user.findMany()

    res.status(200).json({users})
});

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
    console.log(`Server is listening at PORT: ${PORT}`)
})