import "@valxel/ui/web/styles.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { OpenFeatureProvider } from "@openfeature/react-sdk";
import { App } from "./App";
import { createApiClient } from "./api/client";
import { session, signIn, signOut } from "./auth";
import { createChatClient } from "./chat/client";
import { startCohorts } from "./cohorts";
import { startFlags } from "./flags";
import { startErrors } from "./errors";
import { startTelemetry } from "./telemetry";

const root = document.getElementById("root");
if (!root) throw new Error("Missing #root element");

startTelemetry();
void startErrors();
void startFlags();
startCohorts();
createRoot(root).render(
  <StrictMode>
    <OpenFeatureProvider>
      <App
        api={createApiClient("")}
        chat={createChatClient()}
        auth={{
          session: () => session(),
          signIn: () => {
            signIn();
          },
          signOut: () => signOut(),
        }}
      />
    </OpenFeatureProvider>
  </StrictMode>,
);
