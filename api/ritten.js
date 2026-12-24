import { handler } from "../lib/http.js";
import { trips } from "../lib/metro.js";

// GET /api/ritten?van=waterlooplein&naar=bijlmer-arena&aantal=4
export default handler((q) => trips({
  van: q.get("van"), naar: q.get("naar"),
  aantal: Math.min(Math.max(parseInt(q.get("aantal"), 10) || 4, 1), 10),
}), 30);
