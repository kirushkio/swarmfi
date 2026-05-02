import 'dotenv/config';
import { initScout } from './agents/scout.js';
import { initAnalyst } from './agents/analyst.js';
import { initTrader } from './agents/trader.js';
import { initExecutor } from './agents/executor.js';

if (!global.broadcastLog) {
  global.broadcastLog = (agent, service, status, msg) => {
    console.log(`[${agent}] [${service}] [${status}] ${msg}`);
  };
  global.broadcastState = () => {};
  global.broadcastStat = () => {};
  global.addHistory = () => {};
}

console.log('--- Starting SwarmFi Agent Pipeline ---');

initAnalyst();
initTrader();
initExecutor();
initScout(false);
