import { Suspense } from "solid-js";
import { MetaProvider, Title, Meta } from "@solidjs/meta";
import { Router } from "@solidjs/router";
import { FileRoutes } from "@solidjs/start/router";
import "./root.css";

export default function App() {
  return (
    <MetaProvider>
      <Title>Betting Calculator</Title>
      <Meta charset="utf-8" />
      <Meta
        name="viewport"
        content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no"
      />
      <Router
        root={(props) => (
          <>
            <script src="https://telegram.org/js/telegram-web-app.js"></script>
            <Suspense>{props.children}</Suspense>
          </>
        )}
      >
        <FileRoutes />
      </Router>
    </MetaProvider>
  );
}
