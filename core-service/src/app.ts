import 'dotenv/config';
import express, { type Express, type Request, type Response } from 'express';

const app: Express = express();

app.get('/', (_: Request, res: Response) => {
  res.status(200).send('Hello from Express.js!');
});

export default app;
