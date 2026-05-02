import axl from '../services/axl.js';
import uniswap from '../services/uniswap.js';
import ens from '../services/ens.js';

const AGENT_NAME = 'trader.swarm.eth';
let walletAddress;

export async function initTrader() {
  walletAddress = await ens.resolve(AGENT_NAME, AGENT_NAME);
  if(global.broadcastLog) global.broadcastLog(AGENT_NAME, 'CORE', 'INFO', `Running as: ${walletAddress}`);
  
  axl.listen(AGENT_NAME, async (data) => {
    if(global.broadcastState) global.broadcastState('trader', 'active');
    
    setTimeout(async () => {
      if (data.riskScore >= 7) {
        try {
          if(global.broadcastLog) global.broadcastLog(AGENT_NAME, 'CORE', 'INFO', `Received data: ${JSON.stringify(data)}`);
          
          const [tokenIn, tokenOut] = data.pair.split('/');
          const { quote, swapPayload } = await uniswap.getQuote(AGENT_NAME, {
            tokenIn: tokenIn,
            tokenOut: tokenOut,
            amount: '0.1',
            slippage: 0.5
          });
          
          if(global.broadcastLog) global.broadcastLog(AGENT_NAME, 'CORE', 'SUCCESS', `Quote for ${data.pair}: ${quote} ${tokenOut}.`);
          if(global.broadcastState) global.broadcastState('trader', 'done');
          axl.send('executor.swarm.eth', { from: AGENT_NAME, swapPayload });
        } catch (err) {
          if(global.broadcastLog) global.broadcastLog(AGENT_NAME, 'CORE', 'ERROR', err.message);
          if(global.broadcastState) global.broadcastState('trader', 'failed');
        }
      }
    }, 900);
  });
}
