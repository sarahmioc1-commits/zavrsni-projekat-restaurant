import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { GoogleOAuthProvider } from "@react-oauth/google";

import "./styles/globals.css";
import "./styles/variables.css";

import App from "./App";
import { AuthProvider } from "./context/AuthContext.jsx";

// DEBUG (da vidimo šta stvarno čita iz .env)
console.log(
  "GOOGLE CLIENT ID RAW:",
  JSON.stringify(import.meta.env.VITE_GOOGLE_CLIENT_ID),
  "LEN:",
  import.meta.env.VITE_GOOGLE_CLIENT_ID?.length
);

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}>
      <BrowserRouter>
        <AuthProvider>
          <App />
        </AuthProvider>
      </BrowserRouter>
    </GoogleOAuthProvider>
  </React.StrictMode>
);
