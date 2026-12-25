import app from './app.ts';

const PORT = process.env.PORT;

app.listen(PORT, () => {
  console.log(`Core service listening on port ${PORT}`);
});
