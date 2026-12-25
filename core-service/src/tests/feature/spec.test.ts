import request from 'supertest';
import app from '../../app.ts';

describe('Test describe', () => {
  it('Test', async () => {
    const res = await request(app).get('/').expect(200);

    expect(res.text).toEqual('Hello from Express.js!');
  });
});
