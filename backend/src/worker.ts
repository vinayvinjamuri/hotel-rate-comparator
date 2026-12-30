import { NativeConnection, Worker } from "@temporalio/worker";
import * as activities from "./activities/supplierActivities";

async function run() {
  const connection = await NativeConnection.connect({ address: process.env.TEMPORAL_ADDRESS ?? "localhost:7233" });
  const worker = await Worker.create({
    connection,
    namespace: "default",
    taskQueue: "hotel-rate-comparator",
    workflowsPath: require.resolve("./workflows/hotelWorkflow"),
    activities
  });
  console.log("Temporal worker listening on hotel-rate-comparator");
  await worker.run();
}
run().catch(error => { console.error(error); process.exit(1); });
