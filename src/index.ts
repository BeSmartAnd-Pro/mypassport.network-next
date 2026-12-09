import {NextRequest, NextResponse} from 'next/server.js';
import {LoginFlow, successUrl, type LoginResult} from '@besmartandpro/mypassport.network-client';

export interface NextLoginOptions {flow: LoginFlow; onLogin(result: LoginResult): Promise<void>; successPath?: string; cookieName?: string}
/** Route Handlers for the Node.js runtime. Secrets and tokens stay on the server. */
export function createMyPassportHandlers({flow, onLogin, successPath = '/', cookieName = 'mypassport_login'}: NextLoginOptions) {
  const destination = successUrl(flow, successPath);
  const cookie = {httpOnly:true, sameSite:'lax' as const, secure:flow.redirectUri.protocol === 'https:', path:'/'};
  return {
    async login() {
      const {url, browserState} = await flow.begin();
      const response = NextResponse.redirect(url, 303);
      response.cookies.set(cookieName, browserState, {...cookie, maxAge:600});
      response.headers.set('Cache-Control', 'no-store');
      return response;
    },
    async callback(request: NextRequest) {
      let response: NextResponse;
      try {
        const result = await flow.complete(new URL(request.url), request.cookies.get(cookieName)?.value);
        await onLogin(result);
        response = NextResponse.redirect(destination, 303);
      } catch {
        response = NextResponse.json({error:'Logowanie nie powiodło się. Rozpocznij je ponownie.'}, {status:400});
      }
      response.cookies.set(cookieName, '', {...cookie, maxAge:0});
      response.headers.set('Cache-Control', 'no-store');
      return response;
    }
  };
}
