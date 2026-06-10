#!/usr/bin/env node
// The lab's bridge: real testnet4 P2P on one side, WebSocket for the browser
// on the other. The bridge itself is the schema package's reference one.
import { startBridge } from '@bitcoin-desktop/schema/bridge/bridge.mjs';

const args = process.argv.slice(2);
const i = args.indexOf('--port');
const bridge = await startBridge({
  network: 'btc:testnet4',
  wsPort: i >= 0 ? parseInt(args[i + 1], 10) : 8335,
});
console.log(`\n  testnet4 lab bridge: ws://localhost:${bridge.port}\n  open https://bitcoin-desktop.github.io/testnet4/ and sync from genesis\n`);
