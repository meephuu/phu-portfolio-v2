import Portfolio from "./pages/Portfolio.jsx";

// Home ("/") and the shelf ("/projects") live in one component so the CD can
// fly from one page into the other. See src/pages/Portfolio.jsx.
export default function App() {
  return <Portfolio />;
}
