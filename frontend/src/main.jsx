import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { GoogleOAuthProvider } from "@react-oauth/google";

import "./styles/globals.css";
import "./styles/variables.css";

import App from "./App";
import { AuthProvider } from "./context/AuthContext.jsx";

const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

// DEBUG (da vidimo šta stvarno čita iz .env)
console.log(
  "GOOGLE CLIENT ID RAW:",
  JSON.stringify(googleClientId),
  "LEN:",
  googleClientId?.length
);

const Root = (
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);

ReactDOM.createRoot(document.getElementById("root")).render(
  googleClientId ? (
    <GoogleOAuthProvider clientId={googleClientId}>{Root}</GoogleOAuthProvider>
  ) : (
    Root
  )
);
