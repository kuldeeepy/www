import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Route, Routes } from "react-router-dom";

import Ripples from "./components/Ripples";
import About from "./pages/About";
import Home from "./pages/Home";
import WritingPost from "./pages/WritingPost";
import WritingsList from "./pages/WritingsList";
import "./index.css";

const root = document.getElementById("root");
if (!root) throw new Error("index.html has no #root");

createRoot(root).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/writings" element={<WritingsList />} />
        <Route path="/writings/:slug" element={<WritingPost />} />
      </Routes>
      <Ripples />
    </BrowserRouter>
  </StrictMode>,
);
