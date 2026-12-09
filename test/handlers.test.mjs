import test from 'node:test';
import assert from 'node:assert/strict';
import {NextRequest} from 'next/server.js';
import {fixture} from './flow-fixture.mjs';
import {createMyPassportHandlers} from '../dist/index.js';
test('Next route handlers bind cookies and consume login state',async()=>{
  const f=fixture();let identity;
  const handlers=createMyPassportHandlers({flow:f.flow,onLogin:async result=>{identity=result.identity;},successPath:'/account'});
  const login=await handlers.login();assert.equal(login.status,303);const cookie=login.headers.get('set-cookie');assert.match(cookie,/HttpOnly/);
  const request=new NextRequest(f.flow.redirectUri+'?code=code&state='+f.session.state,{headers:{cookie:cookie.split(';')[0]}});
  const callback=await handlers.callback(request);assert.equal(callback.status,303);assert.equal(callback.headers.get('location'),'https://shop.example/account');assert.equal(identity.subject,'pairwise-user');assert.match(callback.headers.get('set-cookie'),/Max-Age=0/);
  assert.equal((await handlers.callback(request)).status,400);assert.equal(f.exchanges(),1);
});
test('Next callbacks without a browser cookie cannot sign in',async()=>{
  const f=fixture();const handlers=createMyPassportHandlers({flow:f.flow,onLogin:async()=>assert.fail('unexpected login')});await handlers.login();
  assert.equal((await handlers.callback(new NextRequest(f.flow.redirectUri+'?state='+f.session.state))).status,400);assert.equal(f.exchanges(),0);
});
