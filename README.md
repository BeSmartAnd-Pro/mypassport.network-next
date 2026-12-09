# mypassport dla Next.js

## Instalacja

Wymaga Next.js 16 i Node.js 22.12 lub nowszego.

```sh
npm install @besmartandpro/mypassport.network-next
```

## Logowanie

Skonfiguruj `LoginFlow` i magazyn sesji logowania według [README klienta JS](https://github.com/BeSmartAnd-Pro/mypassport.network-client-js#sesje-logowania-w-redis). Ustaw adres `/auth/mypassport/callback` swojej aplikacji w portalu mypassport i w `flow.redirectUri`. Plik z konfiguracją klienta importuj tylko po stronie serwera.

```ts
// lib/mypassport.ts
import {createMyPassportHandlers} from '@besmartandpro/mypassport.network-next';
export const handlers = createMyPassportHandlers({
  flow,
  successPath:'/konto',
  async onLogin(result) {
    // Powiąż konto po result.identity.issuer + subject.
    // Utwórz lokalną sesję z własną biblioteką auth w kontekście Route Handler.
    // Tokeny result.tokens pozostają na backendzie.
  },
});
```

```ts
// app/auth/mypassport/route.ts
import {handlers} from '@/lib/mypassport';
export const runtime = 'nodejs';
export const GET = handlers.login;
```

```ts
// app/auth/mypassport/callback/route.ts
import {handlers} from '@/lib/mypassport';
export const runtime = 'nodejs';
export const GET = handlers.callback;
```

W `onLogin` zapisz lokalną sesję. Jeśli korzystasz z cookies Next.js, użyj `await cookies()`. Po udanym logowaniu adapter przekierowuje na lokalny `successPath`. W razie błędu callback zwraca HTTP 400. Adapter usuwa cookie logowania w obu przypadkach.

Ustaw adres przycisku logowania na `/auth/mypassport`.

## Edytor adresu

`addresses:write` pozwala otworzyć edytor mypassport przez `POST /api/widget-sessions`. Nie umożliwia bezpośredniego zapisu adresu przez REST ani GraphQL. Użytkownik zapisuje zmiany w oknie mypassport; odczyt wyniku wymaga osobnego `addresses:read`.
