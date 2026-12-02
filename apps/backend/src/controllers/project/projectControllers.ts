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

    // check if project already exists, or do we need to create a new one
    if(!projectId) {
        const project = await db.project.create({
            data: {
                userId: "2", // todo: add the logged in user id
                initialPrompt: prompt
            }
        });

        projectId = project.id;
    } else {
        const project = await db.project.findUnique({
            where: {
                id: projectId
                // todo: add the check that in this project userId is the logged in user id
            }
        });

        projectId = project?.id;
    }

    // now check if there is any active sandbox for this project, if not, then create and assign
    let project = await db.project.findUnique({
        where: {
            id: projectId
        }
    });

    let sandboxId;
    let previewUrl;

    if(!project?.activeSandboxId) {

        const sandbox = await createSandbox();

        project = await db.project.update({
            where: {
                id: project?.id
            },
            data: {
                activeSandboxId: sandbox.sandboxId,
                previewUrl: sandbox.previewUrl
            }
        });

        previewUrl = sandbox.previewUrl;
        sandboxId = sandbox.sandboxId;
    } else {
        previewUrl = project.previewUrl;
        sandboxId = project.activeSandboxId;
    }

    // and now call the orchestrator with the project id and the prompt
    await pushMessage(projectId, prompt);

    // send the preview url to the frontend
    return res.status(200).json({success: true, previewUrl});
}

async function pushMessage(projectId: string, prompt: string) {

    const response = await axios.post(`${ORCHESTRATOR_URL}/push/message`, {
        projectId,
        prompt
    });
}