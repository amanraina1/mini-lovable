import type { Request, Response } from "express";
import { prisma as db, prisma } from "@repo/db";

export async function createProject(req: Request, res: Response) {

    let { projectId } = req.body;
    const { prompt } = req.body;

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
    const project = await db.project.findUnique({
        where: {
            id: projectId
        }
    });

    let sandboxId;
    if(!project?.activeSandboxId) {
        // create a e2b sandbox and store the id in the db
    } else {
        sandboxId = project.activeSandboxId
    }

    // and now call the orchestrator with the project id and the prompt
}