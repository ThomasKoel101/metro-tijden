import { InputError } from "./metro.js";

export const handler = (load, maxAge) => async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  try {
    const body = await load(new URL(req.url, "http://localhost").searchParams);
    res.setHeader("Cache-Control", `public, max-age=0, s-maxage=${maxAge}`);
    send(res, 200, body);
  } catch (e) {
    const input = e instanceof InputError;
    if (!input) console.error(e);
    res.setHeader("Cache-Control", "no-store");
    send(res, input ? 400 : 503, { fout: input ? e.message : "Metrotijden zijn nu niet beschikbaar." });
  }
};

function send(res, code, body) {
  res.statusCode = code;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(body));
}
