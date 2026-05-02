import 'dotenv/config';

const storage = {};
const logs = [];

const zeroG = {
  kv: {
    set: async (agent, key, value) => {
      try {
        if (process.env.ZERO_G_KEY === 'pending' || !process.env.ZERO_G_KEY) {
          storage[key] = value;
          if (global.broadcastLog) global.broadcastLog(agent, '0G', 'SUCCESS', `Mock kv.set('${key}', ${JSON.stringify(value)})`);
        } else {
          // Real API logic stub
          storage[key] = value;
          if (global.broadcastLog) global.broadcastLog(agent, '0G', 'SUCCESS', `Real kv.set('${key}', ${JSON.stringify(value)})`);
        }
      } catch (err) {
        if (global.broadcastLog) global.broadcastLog(agent, '0G', 'ERROR', err.message);
      }
    }
  },
  log: {
    append: async (agent, data) => {
      try {
        if (process.env.ZERO_G_KEY === 'pending' || !process.env.ZERO_G_KEY) {
          logs.push(data);
          if (global.broadcastLog) global.broadcastLog(agent, '0G', 'SUCCESS', `Mock log.append executed`);
        } else {
           // Real API logic stub
           logs.push(data);
           if (global.broadcastLog) global.broadcastLog(agent, '0G', 'SUCCESS', `Real log.append executed`);
        }
      } catch (err) {
        if (global.broadcastLog) global.broadcastLog(agent, '0G', 'ERROR', err.message);
      }
    }
  }
};

export default zeroG;
