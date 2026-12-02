import { prisma as db } from "@repo/db";

export class Agent {
    private projectId: string;
    private messages: any;

    constructor(projectId: string) {
        this.projectId = projectId;
        this.messages = [];
    }

    pushMessage(context: string[]) {
        this.messages.push(context);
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