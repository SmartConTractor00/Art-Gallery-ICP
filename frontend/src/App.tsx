import { useEffect } from "react";
import { Route, Routes, useLocation, useNavigationType } from "react-router";
import { Footer } from "./components/Footer.tsx";
import { Navbar } from "./components/Navbar.tsx";
import { NotFound } from "./pages/NotFound.tsx";
import { sitePages } from "./pages.ts";

// New pages start at the top. Back and forward keep the browser's position.
function useScrollToTop() {
  const { pathname } = useLocation();
  const navigationType = useNavigationType();

  useEffect(() => {
    if (navigationType !== "POP") window.scrollTo(0, 0);
  }, [pathname, navigationType]);
}

function App() {
  useScrollToTop();

  return (
    <>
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
