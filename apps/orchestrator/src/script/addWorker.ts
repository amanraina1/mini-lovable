import { prisma as db } from "@repo/db"

async function addWorker() {
    const res = await db.workerNode.create({
        data: {
            url: "http://localhost:3004",
            cpuUsage: 10,
            ramUsage: 10,
            status: "ONLINE"
        }
    });
    
    console.log(res)
}

addWorker();