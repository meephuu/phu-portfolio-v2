import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
// Open Sauce Sans (OFL, not on Google Fonts): Socket Chat case
import "@fontsource/open-sauce-sans/800.css";
import "./index.css";
import App from "./App.jsx";

// The page transitions handle the scroll position themselves (home comes back
// at the top, see Portfolio.jsx); the browser restoring an old one on
// Back/Forward would put the home CD somewhere the flight doesn't expect.
if ("scrollRestoration" in window.history) window.history.scrollRestoration = "manual";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
);
