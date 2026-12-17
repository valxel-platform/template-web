import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { App, type Auth } from "./App";
import type { ChatClient } from "./chat/client";
import { ApiError, type ApiClient } from "./api/client";

const api: ApiClient = { get: () => Promise.reject(new Error("not used")) };

function auth(signedIn = true) {
  const signIn = vi.fn<() => void>();
  const signOut = vi.fn<() => Promise<void>>(() => Promise.resolve());
  const a: Auth = {
    session: () =>
      Promise.resolve(signedIn ? { authenticated: true, sub: "u1", name: "Ada" } : { authenticated: false }),
    signIn,
    signOut,
  };
  return { ...a, signIn, signOut };
}

describe("App", () => {
  it("asks people who aren't signed in to sign in", async () => {
    const a = auth(false);
    render(<App api={api} auth={a} />);
    await userEvent.click(await screen.findByRole("button", { name: "Sign in" }));
    expect(a.signIn).toHaveBeenCalled();
  });

  it("shows who is signed in and signs them out", async () => {
    const a = auth();
    render(<App api={api} auth={a} />);
    expect(await screen.findByText("Signed in as Ada")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Sign out" }));
    expect(a.signOut).toHaveBeenCalled();
  });

  it("treats a failed session check as signed out", async () => {
    const a = { ...auth(), session: () => Promise.reject(new Error("offline")) };
    render(<App api={api} auth={a} />);
    expect(await screen.findByRole("button", { name: "Sign in" })).toBeInTheDocument();
  });
  it("shows the assistant and offers to sign in again when its session ends", async () => {
    const chat: ChatClient = {
      start: () => Promise.reject(new ApiError(401, "Unauthorized")),
      send: vi.fn(),
      decide: vi.fn(),
      get: vi.fn(),
      stream: vi.fn(),
    };
    render(<App api={api} auth={auth()} chat={chat} />);
    await userEvent.type(await screen.findByLabelText("Message"), "hi");
    await userEvent.click(screen.getByRole("button", { name: "Send" }));
    expect(await screen.findByRole("button", { name: "Sign in" })).toBeInTheDocument();
  });
});
