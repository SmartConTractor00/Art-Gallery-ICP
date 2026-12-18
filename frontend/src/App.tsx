import { useEffect } from "react";
import {
  matchPath,
  Route,
  Routes,
  useLocation,
  useNavigationType,
} from "react-router";
import { Background } from "./components/Background.tsx";
import { Footer } from "./components/Footer.tsx";
import { Navbar } from "./components/Navbar.tsx";
import { NotFound } from "./pages/NotFound.tsx";
import { defaultBackground, sitePages } from "./pages.ts";

// New pages start at the top. Back and forward keep the browser's position.
function useScrollToTop() {
  const { pathname } = useLocation();
  const navigationType = useNavigationType();

  useEffect(() => {
    if (navigationType !== "POP") window.scrollTo(0, 0);
  }, [pathname, navigationType]);
}

function useMatchingPage() {
  const { pathname } = useLocation();
  return sitePages.find(({ path }) => matchPath(path, pathname));
}

function App() {
  useScrollToTop();
  const currentPage = useMatchingPage();

  return (
    <>
      <Background look={currentPage?.background ?? defaultBackground} />
      <Navbar />
      <Routes>
        {sitePages.map(({ path, component: Page }) => (
          <Route key={path} path={path} element={<Page />} />
        ))}
        <Route path="*" element={<NotFound />} />
      </Routes>
      <Footer />
    </>
  );
}

export default App;
