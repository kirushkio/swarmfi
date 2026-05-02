import axl from '../services/axl.js';
import keeperhub from '../services/keeperhub.js';
import ens from '../services/ens.js';

const AGENT_NAME = 'executor.swarm.eth';
let walletAddress;

export async function initExecutor() {
  walletAddress = await ens.resolve(AGENT_NAME, AGENT_NAME);
  if(global.broadcastLog) global.broadcastLog(AGENT_NAME, 'CORE', 'INFO', `Running as: ${walletAddress}`);
  
  axl.listen(AGENT_NAME, async (data) => {
    if(global.broadcastState) global.broadcastState('executor', 'active');
    
    setTimeout(async () => {
      try {
        if(global.broadcastLog) global.broadcastLog(AGENT_NAME, 'CORE', 'INFO', `Received swap payload: ${JSON.stringify(data.swapPayload)}`);
        
        const { txHash, status } = await keeperhub.submit(AGENT_NAME, { tx: data.swapPayload, retries: 3, notify: true });
        
        if(global.broadcastLog) global.broadcastLog(AGENT_NAME, 'CORE', 'SUCCESS', `Tx Hash: ${txHash}`);
        if(global.broadcastState) global.broadcastState('executor', 'done');
        if(global.broadcastStat) global.broadcastStat('trade-complete', true);
        
        if(global.addHistory) global.addHistory({ txHash, timestamp: Date.now() });

      } catch (err) {
        if(global.broadcastLog) global.broadcastLog(AGENT_NAME, 'CORE', 'ERROR', err.message);
        if(global.broadcastState) global.broadcastState('executor', 'failed');
      }
    }, 1100);
  });
}
