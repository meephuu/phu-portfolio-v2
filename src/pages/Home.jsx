import { useNavigate } from "react-router-dom";
import MainCDSlider from "../components/MainCDSlider/MainCDSlider.jsx";
import { sections } from "../data/sections.js";

// Home page: the main CD slider. Props come from Portfolio (page transition).
export default function Home({ ref, initialIndex, hiddenId, onActiveChange }) {
  const navigate = useNavigate();
  // Clicking the centered case of a section with its own page opens it,
  // like the ↗ arrow next to its heading.
  const onOpen = (item) => {
    if (item.link) navigate(item.link.to, { state: { fromHome: true } });
  };

  return (
    <main className="overflow-x-clip">
      <MainCDSlider
        ref={ref}
        items={sections}
        initialIndex={initialIndex}
        hiddenId={hiddenId}
        onOpen={onOpen}
        onActiveChange={onActiveChange}
      />
    </main>
  );
}
