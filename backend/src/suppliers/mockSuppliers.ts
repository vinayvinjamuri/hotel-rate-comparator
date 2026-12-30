import type { Request, Response } from "express";

const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export async function supplierA(req: Request, res: Response) {
  const scenario = String(req.query.scenario ?? "");
  if (scenario === "a-fails" || scenario === "both-fail") return res.status(503).json({ error: "Supplier A unavailable" });
  if (scenario === "a-empty" || scenario === "both-empty") return res.json({ hotels: [] });
  if (scenario === "a-slow" || scenario === "both-slow") await wait(7000);
  if (scenario === "a-retry") {
    const attempt = Number(req.query.attempt ?? 1);
    if (attempt < 3) return res.status(503).json({ error: "Temporary Supplier A failure" });
  }
  const price = scenario === "a-retry" ? 3000 : scenario === "a-cheaper" ? 3200 : scenario === "same" ? 4000 : 4600;
  return res.json({ hotels: [{ hotelId: "A-101", name: "Maple Residency", price }] });
}

export async function supplierB(req: Request, res: Response) {
  const scenario = String(req.query.scenario ?? "");
  if (scenario === "b-fails" || scenario === "both-fail") return res.status(503).json({ error: "Supplier B unavailable" });
  if (scenario === "b-empty" || scenario === "both-empty") return res.json({ hotels: [] });
  if (scenario === "b-slow" || scenario === "both-slow") await wait(7000);
  const price = scenario === "b-cheaper" ? 2900 : scenario === "same" ? 4000 : 3900;
  return res.json({ hotels: [{ hotelId: "B-202", name: "City Comfort Hotel", price }] });
}
