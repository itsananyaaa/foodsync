import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css"; // instead of "@/index.css"
import App from "./App"; // instead of "@/App"
import { Toaster } from "./components/ui/sonner"; // instead of "@/components/ui/sonner"

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <App />
    <Toaster />
  </React.StrictMode>,
);

