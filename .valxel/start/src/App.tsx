import { useEffect, useState } from "react";
import type { ApiClient } from "./api/client";
import type { Session } from "./auth";
import { Chat } from "./chat/Chat";
import type { ChatClient } from "./chat/client";

export interface Auth {
  session: () => Promise<Session>;
  signIn: () => void;
  signOut: () => Promise<void>;
}

/** The signed-in shell. The first feature adds its screens here, calling the API through `api`:
 * on an ApiError with status 401 offer to sign in again; report a 5xx with reportError (errors.ts). */
export function App({ auth, chat }: { api: ApiClient; auth: Auth; chat?: ChatClient }) {
  const [who, setWho] = useState<Session | null>(null);

  useEffect(() => {
    auth.session().then(setWho, () => {
      setWho({ authenticated: false });
    });
  }, [auth]);

  if (who === null) return <main aria-busy="true" />;
  if (!who.authenticated) {
    return (
      <main>
        <h1>Hello</h1>
        <button type="button" onClick={auth.signIn}>
          Sign in
        </button>
      </main>
    );
  }

  return (
    <main>
      <header>
        <span>Signed in as {who.name ?? who.sub}</span>
        <button type="button" onClick={() => void auth.signOut()}>
          Sign out
        </button>
      </header>
      <h1>Hello</h1>
      {chat && (
        <Chat
          chat={chat}
          signedOut={() => {
            setWho({ authenticated: false });
          }}
        />
      )}
    </main>
  );
}
