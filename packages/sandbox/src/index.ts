import { Sandbox } from "e2b";

export const SANDBOX_TEMPLATE_ALIAS = "bun-react-template";

export const createSandbox = async () => {
    const sandbox =  await Sandbox.create(SANDBOX_TEMPLATE_ALIAS, {
        timeoutMs: 300_000,
        network: {
            allowPublicTraffic: true
        }
    })
    const previewUrl = `http://${sandbox.getHost(3000)}`;

    return {
        sandboxId: sandbox.sandboxId,
        previewUrl,
    }
}

createSandbox()

// check in the lovable, if i am able to access the url outside of the lovable sandbox