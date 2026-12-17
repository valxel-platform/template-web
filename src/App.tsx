import { useEffect, useState, type SyntheticEvent } from "react";
import { ApiError, type ApiClient } from "./api/client";
import type { Session } from "./auth";
import { reportError } from "./errors";
import { Button, Notice, Page, TextField } from "@valxel/ui/web";
import { Chat } from "./chat/Chat";
import type { ChatClient } from "./chat/client";

export interface Auth {
  session: () => Promise<Session>;
  signIn: () => void;
  signOut: () => Promise<void>;
}

export function App({ api, auth, chat }: { api: ApiClient; auth: Auth; chat?: ChatClient }) {
  const [who, setWho] = useState<Session | null>(null);
  const [name, setName] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    auth.session().then(setWho, () => {
      setWho({ authenticated: false });
    });
  }, [auth]);

  async function submit(e: SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      setMessage((await api.greeting(name.trim())).message);
    } catch (err) {
      setMessage(null);
      if (err instanceof ApiError && err.status === 401) {
        setWho({ authenticated: false }); // the session ended: offer to sign in again
        setError("Your session has ended. Sign in again.");
      } else {
        setError(err instanceof ApiError ? err.detail : "Something went wrong. Try again.");
        // A failure the person saw that isn't theirs to fix: report it, tied to the API's trace.
        if (!(err instanceof ApiError) || err.status >= 500) reportError(err);
      }
    } finally {
      setBusy(false);
    }
  }

  if (who === null) return <main aria-busy="true" />;
  if (!who.authenticated) {
    return (
      <Page title="Hello">
        {error && <Notice tone="danger">{error}</Notice>}
        <Button onClick={auth.signIn}>Sign in</Button>
      </Page>
    );
  }

  return (
    <Page
      title="Hello"
      header={
        <>
          <span>Signed in as {who.name ?? who.sub}</span>
          <Button kind="secondary" onClick={() => void auth.signOut()}>
            Sign out
          </Button>
        </>
      }
    >
      <form onSubmit={(e) => void submit(e)}>
        <TextField
          label="Your name"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
          }}
          required
          maxLength={100}
        />
        <Button type="submit" busy={busy} disabled={busy || !name.trim()}>
          Greet me
        </Button>
      </form>
      {message && <p role="status">{message}</p>}
      {error && <Notice tone="danger">{error}</Notice>}
      {chat && (
        <Chat
          chat={chat}
          signedOut={() => {
            setWho({ authenticated: false });
          }}
        />
      )}
    </Page>
  );
}
