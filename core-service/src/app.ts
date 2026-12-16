import 'dotenv/config';
import express, { type Express, type Request, type Response } from 'express';

const PORT = process.env.PORT;

const app: Express = express();

app.get('/', (_: Request, res: Response) => {
  res.send('Hello from Express.js!');
});

app.listen(PORT, () => {
  console.log(`Core service listening on port ${PORT}`);
});
