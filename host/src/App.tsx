import { Suspense, lazy } from "react";
import {add} from "remote/utils";

const RemoteButton = lazy(() => import("remote/RemoteButton"));

console.log(add(1, 2));

function App() {
  return (
    <div style={{ padding: 24 }}>
      <h1>Host App</h1>
      <Suspense fallback={<div>Loading remote...</div>}>
        <RemoteButton />
      </Suspense>
    </div>
  );
}

export default App;
