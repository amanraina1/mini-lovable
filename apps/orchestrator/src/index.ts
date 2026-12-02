import express from "express";
import type { Request, Response } from "express"
import { prisma as db } from "@repo/db"
import axios from "axios";

const app = express();

const PORT = process.env.PORT || 3003;

async function pushTheMessageToWorker(url: string, projectId: string, prompt: string) {

    try {
        const response = await axios.post(url, {
            projectId,
            prompt
        });

        return response;
    } catch (err) {
        throw err
    }
}

async function pushMessages(req: Request, res: Response) {

    const { projectId, prompt } = req.body

    if(!projectId) {
        return res.status(400).json({message: "Project id is required"})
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

    return res.status(200).json({success: true, workerNode: resp})
}

app.post("/api/v1/push/messages", pushMessages);

app.listen(PORT, () => {
    console.log(`Server is listening at PORT: ${PORT}`)
})