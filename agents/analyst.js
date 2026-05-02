import axl from '../services/axl.js';
import zeroG from '../services/zeroG.js';
import ens from '../services/ens.js';

const AGENT_NAME = 'analyst.swarm.eth';
let walletAddress;

export async function initAnalyst() {
  walletAddress = await ens.resolve(AGENT_NAME, AGENT_NAME);
  if(global.broadcastLog) global.broadcastLog(AGENT_NAME, 'CORE', 'INFO', `Running as: ${walletAddress}`);
  
  axl.listen(AGENT_NAME, (signal) => {
    if(global.broadcastState) global.broadcastState('analyst', 'active');
    
    setTimeout(() => {
      try {
        if(global.broadcastLog) global.broadcastLog(AGENT_NAME, 'CORE', 'INFO', `Received signal: ${JSON.stringify(signal)}`);
        
        const riskScore = 6 + Math.random() * 4;
        if(global.broadcastStat) global.broadcastStat('val-score', riskScore);
        if(global.broadcastLog) global.broadcastLog(AGENT_NAME, 'CORE', 'INFO', `Risk score: ${riskScore.toFixed(2)}/10`);
        
        const decision = riskScore >= 7 ? 'APPROVED' : 'REJECTED';
        if(global.broadcastStat) global.broadcastStat('val-decision', decision);

        zeroG.kv.set(AGENT_NAME, 'trade_score', riskScore);
        zeroG.kv.set(AGENT_NAME, 'decision', decision);
        zeroG.log.append(AGENT_NAME, { pair: signal.pair, score: riskScore, priceGap: signal.gap, timestamp: Date.now() });

        if (decision === 'APPROVED') {
          if(global.broadcastState) global.broadcastState('analyst', 'done');
          axl.send('trader.swarm.eth', { from: AGENT_NAME, ...signal, riskScore });
        } else {
          if(global.broadcastLog) global.broadcastLog(AGENT_NAME, 'CORE', 'WARNING', `Trade rejected.`);
          if(global.broadcastState) global.broadcastState('analyst', 'failed');
        }
      } catch (err) {
        if(global.broadcastLog) global.broadcastLog(AGENT_NAME, 'CORE', 'ERROR', err.message);
        if(global.broadcastState) global.broadcastState('analyst', 'failed');
      }
    }, 1000);
  });
}
