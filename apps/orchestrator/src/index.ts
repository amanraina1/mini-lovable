import express from "express";
import type { Request, Response } from "express"
import { prisma as db } from "@repo/db"
import axios from "axios";

const app = express();

const PORT = process.env.PORT || 3003;
const WORKER_URL = process.env.WORKER_URL || "http://localhost:3004"

async function pushTheMessageToWorker(url: string, projectId: string, prompt: string) {

    try {
        const response = await axios.post(`${url}/api/message`, {
            projectId,
            prompt
        });

        return response.data;
    } catch (err) {
        throw err
    }
}

async function pushMessages(req: Request, res: Response) {

    const { projectId, prompt } = req.body

    if(!projectId || !prompt) {
        return res.status(400).json({message: "Project id and prompt are required"})
    }

    const project = await db.project.findUnique({
        where: {
            id: projectId
        }
    })

    if(!project) {
        return res.status(400).json({success: false, message: "No project found with this id"})
    }

    let workerUrl;
    if(project.aliveAgentNodeId) {
        const agentNode = await db.workerNode.findUnique({
            where: {
                id: project.aliveAgentNodeId
            }
        })

        workerUrl = agentNode?.url;
    } else {
        const agentNodes = await db.workerNode.findMany({
            where: {
                status: "ONLINE"
            },
            orderBy: {
                cpuUsage: "asc"
            }
        });

        if(agentNodes.length == 0) {
            return res.status(500).json({message: "No worker node is available currently"})
        }

        await db.project.update({
            where: {
                id: projectId
            },
            data: {
                aliveAgentNodeId: agentNodes[0]?.id
            }
        });

        workerUrl = agentNodes[0]?.url;
    }

    if(!workerUrl) {
        return res.status(500).json({success: false, message: "No worker url is found"})
    }

    const resp = await pushTheMessageToWorker(workerUrl, projectId, prompt);

    return res.status(200).json({success: true})
}

app.post("/api/v1/push/message", pushMessages);

app.listen(PORT, () => {
    console.log(`Server is listening at PORT: ${PORT}`)
})