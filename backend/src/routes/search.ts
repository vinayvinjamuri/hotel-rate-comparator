import { Router } from "express";
import { Client, Connection } from "@temporalio/client";
import { randomUUID } from "node:crypto";
import { z } from "zod";

const router = Router();
const schema = z.object({
  city: z.string().trim().min(2),
  checkIn: z.iso.date(),
  checkOut: z.iso.date(),
  scenario: z.string().optional()
}).refine(v => v.checkOut > v.checkIn, { message: "Check-out must be after check-in", path: ["checkOut"] });

async function makeClient() {
  const connection = await Connection.connect({ address: process.env.TEMPORAL_ADDRESS ?? "localhost:7233" });
  return { connection, client: new Client({ connection }) };
}

router.post("/search-hotels", async (req, res) => {
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid input" });
  try {
    const { connection, client } = await makeClient();
    const workflowId = `hotel-search-${randomUUID()}`;
    await client.workflow.start("compareHotelRates", {
      taskQueue: "hotel-rate-comparator", workflowId, args: [parsed.data]
    });
    await connection.close();
    return res.status(202).json({ workflowId });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not start hotel search";
    return res.status(503).json({ error: message });
  }
});

router.get("/search-hotels/:workflowId", async (req, res) => {
  let connection: Connection | undefined;
  try {
    const opened = await makeClient(); connection = opened.connection;
    const handle = opened.client.workflow.getHandle(req.params.workflowId);
    const hotel = await handle.result();
    return res.json({ hotel });
  } catch (error) {
    const cause = error instanceof Error ? (error as Error & { cause?: unknown }).cause : undefined;
    const message = cause instanceof Error ? cause.message : error instanceof Error ? error.message : "Hotel search failed";
    return res.status(502).json({ error: message });
  } finally { await connection?.close(); }
});

router.delete("/search-hotels/:workflowId", async (req, res) => {
  let connection: Connection | undefined;
  try {
    const opened = await makeClient(); connection = opened.connection;
    await opened.client.workflow.getHandle(req.params.workflowId).cancel();
    return res.status(202).json({ message: "Search cancellation requested" });
  } catch {
    return res.status(404).json({ error: "Workflow not found or already finished" });
  } finally { await connection?.close(); }
});
export default router;
