import { validate, type Submission } from "@/data/request";

const error = (message: string, status: number) => Response.json({ error: message }, { status });
const maxBytes = 12_288;

async function readPayload(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) throw new Error();
  const decoder = new TextDecoder();
  let size = 0,
    body = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > maxBytes) {
      await reader.cancel();
      throw new Error();
    }
    body += decoder.decode(value, { stream: true });
  }
  return JSON.parse(body + decoder.decode());
}

export async function POST(request: Request) {
  if (request.headers.get("sec-fetch-site") === "cross-site")
    return error("Submit through the ELORS website.", 403);
  if (request.headers.get("content-type")?.split(";")[0] !== "application/json")
    return error("Expected JSON.", 415);
  let data: Submission;
  try {
    const raw = await readPayload(request);
    const clean = (value: unknown) => (typeof value === "string" ? value.trim() : "");
    data = {
      kind: raw.kind,
      email: clean(raw.email),
      product: raw.kind === "access" ? clean(raw.product) : "",
      message: raw.kind === "contact" ? clean(raw.message) : "",
      consent: raw.consent === true,
    };
  } catch {
    return error("Check the form size and try again.", 400);
  }
  const problem = validate(data);
  if (problem) return error(problem, 422);
  const endpoint = process.env.ELORS_REQUEST_WEBHOOK;
  if (!endpoint) return error("External delivery is not configured. Reload to use the local preview.", 503);
  try {
    const url = new URL(endpoint);
    if (url.protocol !== "https:") throw new Error();
    const headers = new Headers({ "Content-Type": "application/json" });
    const key = process.env.ELORS_REQUEST_TOKEN;
    if (key) headers.set("Authorization", "Bearer " + key);
    const result = await fetch(url, {
      method: "POST",
      headers,
      body: JSON.stringify({ ...data, createdAt: new Date().toISOString() }),
      redirect: "error",
      signal: AbortSignal.timeout(8000),
      cache: "no-store",
    });
    if (!result.ok) throw new Error();
    return Response.json({ accepted: true });
  } catch {
    return error("Delivery couldn’t be confirmed. Your form is still here. Please try again later.", 502);
  }
}
