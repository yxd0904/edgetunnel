import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const source = await readFile(new URL('../_worker.js', import.meta.url), 'utf8');
test('mutable request state is not declared at module scope', () => {
  assert.doesNotMatch(source, /^let\\s+(?:config_JSON|反代IP|启用SOCKS5反代|启用SOCKS5全局反代|我的SOCKS5账号|parsedSocks5Address|缓存反代IP|缓存反代解析数组|缓存反代数组索引|启用反代兜底|SOCKS5白名单)\\s*[,;=]/m);
  assert.match(source, /const 请求状态 = \\{ config_JSON: null/);
});
test('request state is threaded through websocket and TCP handlers', () => {
  assert.match(source, /处理WS请求\\(request, userID, 请求状态\\)/);
  assert.match(source, /remoteConnWrapper, yourUUID, 请求状态\\)/);
  assert.match(source, /解析地址端口\\(请求状态\\.反代IP, host, yourUUID, 请求状态\\)/);
});
test('SOCKS connection helpers receive credentials explicitly', () => {
  assert.match(source, /function socks5Connect\\(targetHost, targetPort, initialData, parsedSocks5Address\\)/);
  assert.match(source, /function httpConnect\\(targetHost, targetPort, initialData, parsedSocks5Address\\)/);
});
