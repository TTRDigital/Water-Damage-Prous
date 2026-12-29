import { initBotId } from "botid/client/core";

/*
 * Vercel BotID (TTR-4129): marks the lead form's request to /api/lead/ so the route can ask BotID whether a human
 * sent it (checkBotId in app/api/lead/route.ts) and pass the verdict, signed, to TTR OS. No visible challenge.
 */
initBotId({
  protect: [
    { path: "/api/lead/", method: "POST" },
    { path: "/api/lead", method: "POST" },
  ],
});
