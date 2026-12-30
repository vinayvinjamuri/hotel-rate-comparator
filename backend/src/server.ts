import express from "express";
import cors from "cors";
import searchRoutes from "./routes/search";
import { supplierA, supplierB } from "./suppliers/mockSuppliers";

const app = express();
app.use(cors());
app.use(express.json());
app.get("/health", (_req, res) => res.json({ status: "ok" }));
app.get("/supplierA/hotels", supplierA);
app.get("/supplierB/hotels", supplierB);
app.use("/api", searchRoutes);

const port = Number(process.env.PORT ?? 4000);
app.listen(port, () => console.log(`Hotel comparator API listening on http://localhost:${port}`));
