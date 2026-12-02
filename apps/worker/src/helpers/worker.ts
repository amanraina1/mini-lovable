import type { Request, Response } from "express";
import { Agent } from "./AgentClass";
import { prisma as db } from "@repo/db";

const agentLoops = new Map<string, Agent>();

export async function startWorker(req: Request, res: Response) {
    console.log("[MODULE: WORKER] Got the request with this body", req.body)
    const { projectId, prompt } = req.body;

    if(!projectId || !prompt) {
        return res.status(400).json({message: "Project id and prompt are required"})
    }

    try {
        const existingAgent = agentLoops.get(projectId);

        if(existingAgent) {
            existingAgent.pushMessage(prompt);
            return res.status(200).json({success: true, message: "Prompt queued to the active agent successfully"})
        }

        const project = await db.project.findUnique({
            where: {
                id: projectId
            },
            select: {
                messages: true
            }
        });

        if(!project) {
            return res.status(400).json({message: "Project id not found"})
        }

        const racedAgent = agentLoops.get(projectId);

        if(racedAgent) {
            racedAgent.pushMessage(prompt)
            return res.status(200).json({success: true, message: "Prompt queued to the active agent successfully"})
        }

        const newAgent = new Agent(projectId);
        const totalContext = [...project.messages, prompt];
        newAgent.pushMessage(totalContext)
        newAgent.runLoop().catch(err => {
            console.log(`[Agent Error] Project ${projectId}:`, err)
        }).finally(() => {
            // Delete from Map once completely finished so memory stays clean and future runs start fresh
            if (agentLoops.get(projectId) === newAgent) {
                agentLoops.delete(projectId);
            }
        });

        return res.status(202).json({success: true, message: "Agent loop started successfully"})
    } catch (err) {}
}

// export async function startWorker(req: Request, res: Response) {
//     const { projectId, prompt } = req.body;

//     if(!projectId || !prompt) {
//         return res.status(400).json({message: "Project id and prompt are required"})
//     }

//     const project = await db.project.findUnique({
//         where: {
//             id: projectId
//         }
//     });

//     if(!project) {
//         return res.status(400).json({success: false, message: "No project found with this id"});
//     }

//     const projectInMap = agentLoops.get(projectId);

//     if(projectInMap) {
//         // add this new prompt in the loop
//         projectInMap.pushMessage(prompt);
//     } else {
//         // instantiate the new agent class
//         const newAgent = new Agent(projectId);
//         // add the entry in the map
//         agentLoops.set(projectId, newAgent);
//         // get the initial context from the db for this project id
//         await newAgent.initContext(prompt);
//         // call the loop function
//         await newAgent.runLoop();
//     }

//     agentLoops.delete(projectId);

//     res.status(200).json({success: true, message: ""})
// }