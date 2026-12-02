import { prisma as db } from "@repo/db";

export class Agent {
    private projectId: string;
    private messages: any;

    constructor(projectId: string) {
        this.projectId = projectId;
        this.messages = [];
    }

    async initContext(prompt: string) {
        const project = await db.project.findUnique({
            where: {
                id: this.projectId
            },
            include: {
                messages: true
            }
        });

        if(!project) {
            return
        }

        this.messages = [...project.messages, prompt];
    }

    pushMessage(prompt: string) {
        this.messages.push(prompt);
    }

    async runLoop() {

        await new Promise((resolve, reject) => {
            setTimeout(resolve, 3000);
        });

        // while(1) {
        //     if(Math.random() < 0.5) {
        //         break;
        //     }
        // }
    }
}