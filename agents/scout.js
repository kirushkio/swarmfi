import axl from '../services/axl.js';
import ens from '../services/ens.js';

const AGENT_NAME = 'scout.swarm.eth';
let walletAddress;

export async function initScout(forceGap = false) {
  walletAddress = await ens.resolve(AGENT_NAME, AGENT_NAME);
  if(global.broadcastLog) global.broadcastLog(AGENT_NAME, 'CORE', 'INFO', `Running as: ${walletAddress}`);
  if(global.broadcastState) global.broadcastState('scout', 'active');
  
  setTimeout(() => {
    try {
      let gap = Math.random() * 5;
      if (forceGap && gap <= 2) gap += 2.5;

      const PAIRS = ['WETH/USDC', 'WBTC/USDT', 'LINK/USDC', 'UNI/WETH', 'AAVE/USDC'];
      const pair = PAIRS[Math.floor(Math.random() * PAIRS.length)];

      if(global.broadcastStat) {
        global.broadcastStat('val-gap', gap);
        global.broadcastStat('val-pair', pair);
      }
      
      if(global.broadcastLog) global.broadcastLog(AGENT_NAME, 'CORE', 'INFO', `Detected ${pair} price gap: ${gap.toFixed(2)}%`);
      
      if (gap > 2) {
        if(global.broadcastLog) global.broadcastLog(AGENT_NAME, 'CORE', 'INFO', `Gap > 2%, processing ${pair} arbitrage...`);
        if(global.broadcastState) global.broadcastState('scout', 'done');
        axl.send('analyst.swarm.eth', { from: AGENT_NAME, gap, pair });
      } else {
        if(global.broadcastLog) global.broadcastLog(AGENT_NAME, 'CORE', 'WARNING', `Gap <= 2%, no action taken.`);
        if(global.broadcastState) global.broadcastState('scout', 'idle');
      }
    } catch (err) {
      if(global.broadcastLog) global.broadcastLog(AGENT_NAME, 'CORE', 'ERROR', err.message);
      if(global.broadcastState) global.broadcastState('scout', 'failed');
    }
  }, 800);
}
