import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import 'dotenv/config';

import { initScout } from './agents/scout.js';
import { initAnalyst } from './agents/analyst.js';
import { initTrader } from './agents/trader.js';
import { initExecutor } from './agents/executor.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Global state and history tracking
global.pipelineState = { status: 'idle', currentAgent: null, lastUpdate: Date.now() };
global.tradeHistory = [];

initAnalyst();
initTrader();
initExecutor();

let clients = [];

// Log format: [agent-name] [service] [status] message
global.broadcastLog = (agent, service, status, msg) => {
  const formattedMsg = `[${agent}] [${service}] [${status}] ${msg}`;
  const data = JSON.stringify({ type: 'LOG', agent, service, status, msg: formattedMsg });
  clients.forEach(client => client.res.write(`data: ${data}\n\n`));
  console.log(formattedMsg);
};

global.broadcastState = (agent, state) => {
  global.pipelineState = { status: state, currentAgent: agent, lastUpdate: Date.now() };
  const data = JSON.stringify({ type: 'STATE', agent, state });
  clients.forEach(client => client.res.write(`data: ${data}\n\n`));
};

global.broadcastStat = (id, val) => {
  const data = JSON.stringify({ type: 'STAT', id, val });
  clients.forEach(client => client.res.write(`data: ${data}\n\n`));
};

global.addHistory = (trade) => {
  global.tradeHistory.unshift(trade);
  if (global.tradeHistory.length > 10) global.tradeHistory.pop();
};

const server = http.createServer((req, res) => {
  if (req.url === '/') {
    fs.readFile(path.join(__dirname, 'index.html'), (err, content) => {
      if (err) {
        res.writeHead(500);
        res.end('Error loading index.html');
        return;
      }
      res.writeHead(200, { 'Content-Type': 'text/html' });
      res.end(content);
    });
  } else if (req.url === '/logs') {
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive'
    });
    
    const clientId = Date.now();
    clients.push({ id: clientId, res });
    
    req.on('close', () => {
      clients = clients.filter(c => c.id !== clientId);
    });
  } else if (req.url === '/run' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => body += chunk.toString());
    req.on('end', () => {
      let forceGap = false;
      try {
        if (body) forceGap = JSON.parse(body).forceGap;
      } catch (e) {}

      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ status: 'started' }));
      
      global.broadcastLog('system', 'CORE', 'INFO', 'Pipeline triggered by UI.');
      setTimeout(() => initScout(forceGap), 500); 
    });
  } else if (req.url === '/status' && req.method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(global.pipelineState));
  } else if (req.url === '/history' && req.method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(global.tradeHistory));
  } else {
    res.writeHead(404);
    res.end('Not found');
  }
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
