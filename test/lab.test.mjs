// Phase A: genesis-anchored validation. No checkpoint — the trust anchor is
// the protocol itself, starting from the first 25 real testnet4 headers.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { Codec } from '@bitcoin-desktop/schema/codec/codec.js';
import { HeaderEngine } from '@bitcoin-desktop/schema/codec/headers.js';
import { LightNode, MemoryStorage } from '@bitcoin-desktop/schema/codec/node.js';

const dep = (p) => readFile(new URL(import.meta.resolve('@bitcoin-desktop/schema/' + p)), 'utf8').then(JSON.parse);
const local = (p) => readFile(new URL('../' + p, import.meta.url), 'utf8').then(JSON.parse);

const codec = new Codec(await dep('schema/core.jsonld'), await dep('schema/proof.jsonld'));
const chainSchema = await dep('schema/chain.jsonld');
const validateSchema = await dep('schema/validate.jsonld');
const params = chainSchema['@graph'].find((n) => n['@id'] === 'btc:testnet4');
const engine = HeaderEngine.fromSchemas(codec, chainSchema, validateSchema, 'btc:testnet4');

const run = await local('test/vectors/genesis-run.json');
const genesisCheckpoint = {
  height: 0,
  rawHeader: run.headers[0],
  hash: codec.blockHash(codec.decode('BlockHeader', run.headers[0])),
};

test('the genesis anchor IS the network genesis — zero trust assumptions', () => {
  assert.equal(genesisCheckpoint.hash, params.genesisHash);
});

test('heights 1-24 validate from genesis: every rule decided, none skipped wrongly', () => {
  const headers = run.headers.slice(1).map((h) => codec.decode('BlockHeader', h));
  const rows = engine.validateChain(headers, {
    startHeight: 1,
    prevContext: [codec.decode('BlockHeader', run.headers[0])],
    now: 1800000000,
    chainAt: (h) => h >= 0 && h < run.headers.length ? codec.decode('BlockHeader', run.headers[h]) : null,
  });
  for (const row of rows) {
    assert.equal(row.ok, true, `${row.height}: ${JSON.stringify(row.results.filter((r) => r.ok === false))}`);
    const diff = row.results.find((r) => r.label === 'difficulty');
    assert.equal(diff.ok, true, `difficulty decided at ${row.height}`);
    const mtp = row.results.find((r) => r.label === 'median-time-past');
    assert.equal(mtp.ok, true, `mtp decided at ${row.height} (early-chain windows are complete)`);
  }
});

test('a genesis-anchored LightNode syncs the early chain', async () => {
  class Source {
    constructor(headers) { this.headers = headers; this.base = 'vector://'; }
    async tipHeight() { return this.headers.length - 1; }
    async headersRange(start, count) { return this.headers.slice(start, start + count); }
  }
  const node = new LightNode({
    codec, headerEngine: engine, storage: new MemoryStorage(),
    sources: [new Source(run.headers)], checkpoint: genesisCheckpoint, batchSize: 10,
  });
  const meta = await node.init();
  assert.equal(meta.startHeight, 0);
  assert.equal(meta.tipHeight, 0);
  const status = await node.sync();
  assert.equal(status.tipHeight, 24);
  assert.equal(status.headersStored, 25);
});
