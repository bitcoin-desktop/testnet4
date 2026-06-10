# testnet4 lab

**v0.0.1** · The experiment before the wallet: on testnet4, a browser client can be **almost a
full verifier** — so build the no-compromise version here, then port to mainnet with every
degradation made explicit.

**Live:** https://bitcoin-desktop.github.io/testnet4/

> Independent community project; not affiliated with Bitcoin Core.

## Why a testnet4-specific lab

| | mainnet | testnet4 |
|---|---|---|
| headers, full chain | ~76 MB / 950k | **~11 MB / 139k** |
| BIP 158 filters, full chain | ~19 GB — impossible in a browser | **~10 MB — fits in IndexedDB** |
| blocks worth validating | costly | tiny |

Orders of magnitude matter: on testnet4 the browser can hold the *entire* filter chain and
anchor at *genesis* — no checkpoints, no trust anchor but the protocol itself. Elementary
Bitcoin §20.6's "validation gap" nearly closes. The architecture learned here ports to mainnet
as a set of conscious tradeoffs instead of founding assumptions.

Stack: [bitcoin-desktop/schema](https://github.com/bitcoin-desktop/schema) (the spec, consumed
straight from GitHub) → this lab. Mesh transport via
[bitcoin-mesh](https://github.com/bitcoin-desktop/bitcoin-mesh) arrives in phase C.

## Phases

- **A — genesis-anchored headers** ✅ (this): sync all ~139k headers from height 0, every one
  validated (PoW, BIP 94 retargets, min-difficulty walk-backs, timewarp), persisted in
  IndexedDB. Via the bridge: minutes. `npm run bridge`, then open the page.
- **B — the complete filter chain**: BIP 158 filters for every block, filter headers verified
  from genesis; any address scannable privately over all history.
- **C — the wallet**: generate a key / import a tpub, scan everything, SPV + script-verify
  every find; mesh peers as sources.
- **D — spend**: signing lives here (never in the schema), hard-gated to testnet4.

## Quick start

```bash
npm install
npm run bridge        # real testnet4 P2P -> ws://localhost:8335 (2,000 headers/message)
```

then open the [live page](https://bitcoin-desktop.github.io/testnet4/) and sync. Without a
bridge it falls back to esplora (slow but resumable — progress persists across visits).

## License

MIT
