# SwarmFi

SwarmFi is a decentralized AI trading swarm that autonomously detects arbitrage opportunities and executes trades across networks. It coordinates multiple specialized AI agents using an event-driven architecture to analyze risk and submit secure transactions. The entire pipeline operates seamlessly from scanning price feeds to executing on-chain swaps.

## Agent Pipeline
- **Scout**: Monitors live market data and detects price gap opportunities.
- **Analyst**: Evaluates risk scores and persists execution logs immutably.
- **Trader**: Fetches live swap quotes and constructs transaction payloads.
- **Executor**: Securely submits the final transaction to the blockchain.

## Sponsor Integrations
- **Gensyn AXL**: Provides the decentralized messaging layer routing data between the agents.
- **0G Storage**: Stores the Analyst's risk decisions and trade logs immutably.
- **Uniswap**: Supplies real-time token quotes and routing payloads.
- **KeeperHub**: Handles the secure execution and retry logic for submitting the transaction.
- **ENS**: Resolves human-readable agent identities to Ethereum addresses upon initialization.

## Installation & Running
1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure your `.env` file with the required API keys (copy from `.env.example`).
3. Start the backend server and UI:
   ```bash
   node server.js
   ```
4. Open `http://localhost:3000` in your browser.

## Demo Mode
To test the full SwarmFi pipeline and UI dashboard without needing real API keys, run the server with the `--demo` flag. This will bypass external network checks and utilize dummy data and mock service responses locally:
```bash
node server.js --demo
```
