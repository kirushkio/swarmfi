import { ethers } from 'ethers';
import 'dotenv/config';

const ens = {
  resolve: async (agent, name) => {
    try {
      if (process.env.ETH_RPC_URL === 'pending' || !process.env.ETH_RPC_URL) {
        if (global.broadcastLog) global.broadcastLog(agent, 'ENS', 'INFO', `Mock ENS resolution for ${name}`);
        const hex = Buffer.from(name).toString('hex').slice(0, 40).padEnd(40, '0');
        return `0x${hex}`;
      } else {
        if (global.broadcastLog) global.broadcastLog(agent, 'ENS', 'INFO', `Real ENS resolution for ${name} via Ethers RPC...`);
        const provider = new ethers.JsonRpcProvider(process.env.ETH_RPC_URL);
        const address = await provider.resolveName(name);
        if (address) return address;
        
        // Fallback if name not registered
        const hex = Buffer.from(name).toString('hex').slice(0, 40).padEnd(40, '0');
        return `0x${hex}`;
      }
    } catch (err) {
      if (global.broadcastLog) global.broadcastLog(agent, 'ENS', 'ERROR', err.message);
      return '0x0000000000000000000000000000000000000000';
    }
  }
};

export default ens;
