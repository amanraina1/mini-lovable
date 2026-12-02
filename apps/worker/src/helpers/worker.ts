import type { Request, Response } from "express";
import { Agent } from "./AgentClass";
import { prisma as db } from "@repo/db";

const agentLoops = new Map<string, Agent>();

export async function startWorker(req: Request, res: Response) {
    const { projectId, prompt } = req.body;

    if(!projectId || !prompt) {
        return res.status(400).json({message: "Project id and prompt are required"})
    }

    const project = await db.project.findUnique({
        where: {
            id: projectId
        }
    })

    if(!project) {
        return res.status(400).json({success: false, message: "No project found with this id"});
    }

    const projectInMap = agentLoops.get(projectId);

    if(projectInMap) {
        // add this new prompt in the loop
        projectInMap.pushMessage(prompt);
    } else {
        // instantiate the new agent class
        const newAgent = new Agent(projectId);
        // add the entry in the map
        agentLoops.set(projectId, newAgent);
        // get the initial context from the db for this project id
        await newAgent.initContext(prompt);
        // call the loop function
        await newAgent.runLoop();
    }
}