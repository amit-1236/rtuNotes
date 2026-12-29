import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import "./index.css";

const initial = JSON.parse(document.getElementById("initial-catalog")?.textContent || "{}");
document.head.querySelectorAll("[data-seo]").forEach(tag => tag.remove());
ReactDOM.createRoot(document.getElementById("root")).render(<BrowserRouter><App {...initial} /></BrowserRouter>);
