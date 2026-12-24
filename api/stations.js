import { handler } from "../lib/http.js";
import { stations } from "../lib/metro.js";

// GET /api/stations
export default handler(async () => (await stations()).map(({ id, naam, lijnen }) => ({ id, naam, lijnen })), 43200);
