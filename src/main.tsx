import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.tsx";

import { Amplify } from "aws-amplify";
import amplifyconfig from "./amplifyconfiguration.json";  // ✅ v6 file

Amplify.configure(amplifyconfig);  // 🔥 MUST be before rendering

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
