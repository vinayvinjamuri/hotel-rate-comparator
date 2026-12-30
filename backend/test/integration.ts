import assert from "node:assert/strict";

const base = process.env.API_URL ?? "http://localhost:4000";
const input = { city: "Hyderabad", checkIn: "2027-01-10", checkOut: "2027-01-12" };

async function search(scenario: string) {
  const start = await fetch(`${base}/api/search-hotels`, {
    method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ ...input, scenario })
  });
  assert.equal(start.status, 202, `${scenario}: workflow should start`);
  const { workflowId } = await start.json() as { workflowId: string };
  const response = await fetch(`${base}/api/search-hotels/${workflowId}`);
  const body = await response.json() as any;
  return { response, body, workflowId };
}

async function run() {
  let r = await search("a-cheaper");
  assert.equal(r.body.hotel.supplier, "Supplier A");
  r = await search("b-cheaper");
  assert.equal(r.body.hotel.supplier, "Supplier B");
  r = await search("same");
  assert.equal(r.body.hotel.supplier, "Supplier A");
  r = await search("a-fails");
  assert.equal(r.body.hotel.supplier, "Supplier B");
  r = await search("b-fails");
  assert.equal(r.body.hotel.supplier, "Supplier A");
  r = await search("a-empty");
  assert.equal(r.body.hotel.supplier, "Supplier B");
  r = await search("b-empty");
  assert.equal(r.body.hotel.supplier, "Supplier A");
  r = await search("both-empty");
  assert.equal(r.response.status, 502);
  assert.match(r.body.error, /No hotels found/);
  r = await search("both-fail");
  assert.equal(r.response.status, 502);
  assert.match(r.body.error, /Both hotel suppliers failed/);
  r = await search("a-retry");
  assert.equal(r.body.hotel.supplier, "Supplier A", "Supplier A should succeed on its third attempt");
  const slowStartedAt = Date.now();
  r = await search("a-slow");
  assert.equal(r.body.hotel.supplier, "Supplier B", "fast supplier should be used when A times out");
  assert.ok(Date.now() - slowStartedAt < 5500, "the slow supplier must not hold up the workflow beyond five seconds");

  const started = await fetch(`${base}/api/search-hotels`, {
    method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ ...input, scenario: "both-slow" })
  });
  const { workflowId } = await started.json() as { workflowId: string };
  await new Promise(resolve => setTimeout(resolve, 150));
  const cancelled = await fetch(`${base}/api/search-hotels/${workflowId}`, { method: "DELETE" });
  assert.equal(cancelled.status, 202, "workflow cancellation should be accepted");
  const cancelledResult = await fetch(`${base}/api/search-hotels/${workflowId}`);
  assert.equal(cancelledResult.status, 502, "cancelled workflow must not return a hotel result");
  console.log("PASS: 12 Temporal workflow integration scenarios");
}
run().catch(error => { console.error(error); process.exit(1); });
