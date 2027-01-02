import * as oauth from 'oauth4webapi';

const host = 'https://auth.vincentkle.com';
const server = {
  issuer: 'https://qpygzecioddopfvegved.supabase.co/auth/v1',
  token_endpoint: host + '/token',
};
export function createAuth({
  clientId,
  key,
  path,
  scope,
  persistent = false,
  deferInitial = false,
  pendingCard = false,
}: {
  clientId: string;
  key: string;
  path: string;
  scope: string;
  persistent?: boolean;
  deferInitial?: boolean;
  pendingCard?: boolean;
}) {
  const storage = persistent ? localStorage : sessionStorage;
  const client = {
    client_id: clientId,
    id_token_signed_response_alg: 'ES256',
  };
  const redirect = location.origin + path;

  const pending = key + '-pending';
  type Session = {
    client: string;
    access_token: string;
    refresh_token: string;
    expires_at: number;
    user: {
      id: string;
      user_metadata: { full_name: string; avatar_url: string };
    };
  };

  async function signIn() {
    const verifier = oauth.generateRandomCodeVerifier();
    const state = oauth.generateRandomState();
    const nonce = oauth.generateRandomNonce();
    const params = new URLSearchParams({
      client_id: client.client_id,
      redirect_uri: redirect,
      response_type: 'code',
      scope: scope,
      code_challenge_method: 'S256',
      code_challenge: await oauth.calculatePKCECodeChallenge(verifier),
      state,
      nonce,
    });
    sessionStorage.setItem(pending, JSON.stringify({ verifier, state, nonce, at: Date.now() }));
    location.assign(host + '/login?' + params);
  }

  function read(): Session | null {
    const session = JSON.parse(storage.getItem(key) || 'null');
    // Never submit legacy Google refresh tokens to the OAuth client endpoint.
    return session?.client === client.client_id ? session : null;
  }
  type Listener = (event: string, session: Session | null) => void;
  const listeners = new Set<Listener>();
  function notify(session: Session | null) {
    for (const listener of listeners) listener(session ? 'SIGNED_IN' : 'SIGNED_OUT', session);
  }
  function save(session: Session | null, refreshing = false) {
    if (session) storage.setItem(key, JSON.stringify(session));
    else storage.removeItem(key);
    if (refreshing && session && !persistent) {
      for (const listener of listeners) listener('TOKEN_REFRESHED', session);
    } else notify(session);
    return session;
  }
  const channel =
    !persistent && typeof window.BroadcastChannel === 'function' ? new BroadcastChannel(key) : null;
  channel?.addEventListener('message', ({ data }) => {
    if (data === 'logout') void navigator.locks.request(key, () => save(null));
  });
  if (persistent)
    window.addEventListener('storage', (event) => {
      if (event.key === key || event.key === null) notify(read());
    });

  function store(tokens: oauth.TokenEndpointResponse, previous?: Session) {
    const claims = oauth.getValidatedIdTokenClaims(tokens);
    const refresh = tokens.refresh_token ?? previous?.refresh_token;
    if (!refresh || !tokens.expires_in || (previous && claims && claims.sub !== previous.user.id))
      throw Error('Invalid session');
    const user =
      previous?.user ??
      (claims && {
        id: claims.sub,
        user_metadata: {
          full_name: typeof claims.name === 'string' ? claims.name : '',
          avatar_url: typeof claims.picture === 'string' ? claims.picture : '',
        },
      });
    if (!user) throw Error('Missing identity');
    return save(
      {
        client: client.client_id,
        user,
        access_token: tokens.access_token,
        refresh_token: refresh,
        expires_at: Date.now() / 1000 + tokens.expires_in,
      },
      !!previous,
    );
  }

  async function callback() {
    const url = new URL(location.href);
    if (!url.searchParams.has('code') && !url.searchParams.has('error')) return;
    if (url.pathname !== path) return;
    const saved = pendingCard ? sessionStorage.getItem('pending-card') : null;
    history.replaceState(history.state, '', path);
    const attempt = JSON.parse(sessionStorage.getItem(pending) || 'null');
    if (!attempt || Date.now() - attempt.at > 600000) throw Error('Expired login');
    sessionStorage.removeItem(pending);
    if (saved?.startsWith('#')) history.replaceState(null, '', path + saved);
    const params = oauth.validateAuthResponse(server, client, url, attempt.state);
    await navigator.locks.request(key, async () => {
      const response = await oauth.authorizationCodeGrantRequest(
        server,
        client,
        oauth.None(),
        params,
        redirect,
        attempt.verifier,
        { signal: AbortSignal.timeout(15000) },
      );
      store(
        await oauth.processAuthorizationCodeResponse(server, client, response, {
          expectedNonce: attempt.nonce,
          requireIdToken: true,
        }),
      );
    });
  }
  const ready = callback().then(
    () => true,
    () => false,
  );

  async function current() {
    await ready;
    if (!persistent && !read()) return null;
    // Serialize rotating refresh tokens across tabs and concurrent API requests.
    return navigator.locks.request(key, async () => {
      const session = read();
      if (!session || session.expires_at > Date.now() / 1000 + 60) return session;
      try {
        const response = await oauth.refreshTokenGrantRequest(
          server,
          client,
          oauth.None(),
          session.refresh_token,
          { signal: AbortSignal.timeout(15000) },
        );
        return store(await oauth.processRefreshTokenResponse(server, client, response), session);
      } catch (error) {
        if (error instanceof oauth.ResponseBodyError && error.error === 'invalid_grant')
          return save(null);
        throw error;
      }
    });
  }

  const auth = {
    async getSession() {
      return { data: { session: await current() } };
    },
    onAuthStateChange(listener: Listener) {
      listeners.add(listener);
      if (deferInitial)
        void ready.then(() => {
          if (listeners.has(listener)) listener('INITIAL_SESSION', read());
        });
      else listener('INITIAL_SESSION', read());
      return {
        data: {
          subscription: {
            unsubscribe() {
              listeners.delete(listener);
            },
          },
        },
      };
    },
    async signOut() {
      sessionStorage.removeItem(pending);
      await navigator.locks.request(key, () => save(null));
      channel?.postMessage('logout');
    },
  };

  return { auth, signIn, ready };
}
