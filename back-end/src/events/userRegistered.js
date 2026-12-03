import { publishEmailJob } from "./emailJobs.js";

export const publishUserRegisteredEvent = (user) =>
    publishEmailJob("USER_REGISTERED", { userId: user.id, name: user.name, email: user.email });