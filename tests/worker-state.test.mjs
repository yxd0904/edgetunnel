import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../_worker.js', import.meta.url), 'utf8');

test('mutable request state is not declared at module scope', () => {
  assert.doesNotMatch(source, /^(?:let|var)\\s/m);
  assert.match(source, /const 请求状态 = \\{ config_JSON: null/);
});

test('each fetch creates and passes its own request state', () => {
  assert.match(source, /async fetch\\(request, env, ctx\\) \\{\\s*const 请求状态 = \\{/);
  assert.equal((source.match(/读取config_JSON\\(env, host, userID, (?:false|true), 请求状态\\)/g) || []).length, 3);
  assert.match(source, /await 反代参数获取\\(request, 请求状态\\)/);
  assert.match(source, /处理WS请求\\(request, userID, 请求状态\\)/);
});

test('request state is passed through every TCP and proxy-resolution call site', () => {
  const tcpCalls = source.match(/await forwardataTCP\\([^;]+\\);/g) || [];
  assert.equal(tcpCalls.length, 2);
  assert.ok(tcpCalls.every(call => /yourUUID, 请求状态\\)$/.test(call)));
  assert.match(source, /解析地址端口\\(请求状态\\.反代IP, host, yourUUID, 请求状态\\)/);
});

test('SOCKS connection helpers receive credentials explicitly', () => {
  assert.match(source, /function socks5Connect\\(targetHost, targetPort, initialData, parsedSocks5Address\\)/);
  assert.match(source, /function httpConnect\\(targetHost, targetPort, initialData, parsedSocks5Address\\)/);
  assert.match(source, /socks5Connect\\('check\\.socks5\\.090227\\.xyz', 80, initialData, parsedSocks5Address\\)/);
  assert.match(source, /httpConnect\\('check\\.socks5\\.090227\\.xyz', 80, initialData, parsedSocks5Address\\)/);
});
