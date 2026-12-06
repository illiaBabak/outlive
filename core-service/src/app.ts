import express, { type Express, type Request, type Response } from "express";

const app: Express = express();
const PORT = 3000;

app.get("/", (req: Request, res: Response) => {
  res.send("Hello from Express.js!");
});

app.listen(PORT, () => {
  console.log(`Core service listening on port ${PORT}`);
});
