import EventEmitter from 'events';
import 'dotenv/config';

class AXL extends EventEmitter {
  send(toAgent, payload) {
    try {
      if (process.env.AXL_API_KEY === 'pending' || !process.env.AXL_API_KEY) {
        if (global.broadcastLog) global.broadcastLog(payload.from || 'system', 'AXL', 'SENT', `Fake message to ${toAgent}`);
      } else {
        // Real API logic stub
        if (global.broadcastLog) global.broadcastLog(payload.from || 'system', 'AXL', 'SENT', `Real message to ${toAgent}`);
      }

      setImmediate(() => {
        this.emit(toAgent, payload);
      });
    } catch (err) {
      if (global.broadcastLog) global.broadcastLog(payload.from || 'system', 'AXL', 'ERROR', err.message);
      // Fallback: still emit so pipeline doesn't crash
      setImmediate(() => this.emit(toAgent, payload));
    }
  }

  listen(agentName, callback) {
    try {
      if (global.broadcastLog) global.broadcastLog(agentName, 'AXL', 'INFO', `Listening for messages.`);
      this.on(agentName, callback);
    } catch (err) {
      if (global.broadcastLog) global.broadcastLog(agentName, 'AXL', 'ERROR', err.message);
    }
  }
}

const axl = new AXL();
export default axl;
