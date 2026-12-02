import express from "express";
import type { Request, Response } from "express"
import { prisma as db } from "@repo/db"
import axios from "axios";

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3003;

async function pushTheMessageToWorker(url: string, projectId: string, prompt: string) {
    console.log(url)
    try {
        await axios.post(`${url}/api/v1/push/message`, {
            projectId,
            prompt
        });
    } catch (err) {
        throw err
    }
}

async function pushMessages(req: Request, res: Response) {

    console.log("[MODULE: ORCHESTRATOR] Got the request with this body", req.body)

    const { projectId, prompt } = req.body

    if(!projectId || !prompt) {
        return res.status(400).json({success: false, message: "[MODULE: ORCHESTRATOR]: Project id and prompt are required"})
    }

    try {
        const project = await db.project.findUnique({
            where: {
                id: projectId
            }
        });

        if(!project) {
            return res.status(400).json({success: false, message: "No project found with this id"})
        }

        let workerUrl;
        if(project.aliveAgentNodeId) {
            const workerNode = await db.workerNode.findUnique({
                where: {
                    id: project.aliveAgentNodeId
                }
            })

            if(!workerNode) {
                return res.status(400).json({success: false, message: "No worker node found with this id"})
            }

            workerUrl = workerNode.url;
        } else {
            const workerNodes = await db.workerNode.findMany({
                where: {
                    status: "ONLINE"
                },
                orderBy: {
                    cpuUsage: "asc"
                }
            });

            if(workerNodes.length == 0) {
                return res.status(500).json({message: "No worker node is available currently"})
            }

            await db.project.update({
                where: {
                    id: projectId
                },
                data: {
                    aliveAgentNodeId: workerNodes[0]?.id
                }
            });

            workerUrl = workerNodes[0]?.url;
        }

        if(!workerUrl) {
            return res.status(500).json({success: false, message: "No worker url is found"})
        }

        await pushTheMessageToWorker(workerUrl, projectId, prompt);

        return res.status(200).json({success: true, url : workerUrl});

    } catch (err) {
        // console.log("[MODULE: ORCHESTRATOR] ", err.message)
        res.status(500).json({success: false, message: "Something wrong"})
    }
}

app.post("/api/v1/push/message", pushMessages);

app.listen(PORT, () => {
    console.log(`Orchestrator server is listening at PORT: ${PORT}`)
})