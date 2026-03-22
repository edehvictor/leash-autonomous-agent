import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { WebSocketServer } from 'ws';
import http from 'http';
import { Agent } from './src/agent';
import { parsePolicy } from './src/parser';


const app = express();
app.use(cors({ origin: 'http://localhost:3000' }));
app.use(express.json());

const server = http.createServer(app);
const wss = new WebSocketServer({ server });

const agent = new Agent(wss);
agent.start();

app.post('/api/parse', async (req, res) => {
  try {
     const parsed = await parsePolicy(req.body.instruction);
     res.json(parsed);
  } catch (err: any) {
     res.status(400).json({ error: err.message });
  }
});



app.post('/api/policy', (req, res) => {
  agent.setPolicy(req.body);
  res.json({ status: "Policy activated on agent lock" });
});

server.listen(3001, () => {
  console.log("LEASH Node Backend API & WSS listening on port 3001");
});
