import type { Request, Response } from "express";
import { prisma as db } from "@repo/db";
import { createSandbox } from "@repo/sandbox";
import axios from "axios"

const ORCHESTRATOR_URL = process.env.ORCHESTRATOR_URL || "http://localhost:3002"

export async function createProject(req: Request, res: Response) {

    let { projectId } = req.body;
    const { prompt } = req.body;

    if(!prompt) {
        return res.status(400).json({message: "Project id and prompt are required"})
    }

    try {
        // check if project already exists, or do we need to create a new one
        let project = await db.project.findUnique({
            where: {
                id: projectId,
                // todo: add the check that in this project userId is the logged in user id
                userId: "59140d6d-db04-40e9-b6e2-de5c7b76fa27"
            }
        });

        if(!project) {
            project = await db.project.create({
                data: {
                    userId: "59140d6d-db04-40e9-b6e2-de5c7b76fa27", // todo: add the logged in user id
                    initialPrompt: prompt
                }
            });
        }

        let previewUrl;

        if(!project.activeSandboxId) {
            const sandbox = await createSandbox();

            project = await db.project.update({
                where: {
                    id: project.id
                },
                data: {
                    activeSandboxId: sandbox.sandboxId,
                    previewUrl: sandbox.previewUrl
                }
            });

            previewUrl = sandbox.previewUrl;
        } else {
            previewUrl = project.previewUrl;
        }

        // and now call the orchestrator with the project id and the prompt
        const workerNode = await pushMessage(projectId, prompt);

        console.log("[MODULE: BE] [WORKER NODE]: ", workerNode)

        // send the preview url to the frontend
        return res.status(200).json({success: true, previewUrl, workerNodeUrl: workerNode?.url});

    } catch (err) {
        console.log("[MODULE: BE] ", err)
        res.status(500).json({success: false, message: "Something wrong"})
    }
}

async function pushMessage(projectId: string, prompt: string) {

    try {
        const response = await axios.post(`${ORCHESTRATOR_URL}/push/message`, {
            projectId,
            prompt
        });

        return response.data;
    } catch (err) {
        console.log("[MODULE: BE] ", err)
        throw err;
    }
}