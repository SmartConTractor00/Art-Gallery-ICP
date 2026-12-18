import { matchPath, Route, Routes, useLocation } from "react-router";
import { Background } from "./components/Background.tsx";
import { Footer } from "./components/Footer.tsx";
import { Navbar } from "./components/Navbar.tsx";
import { PageTransition } from "./components/PageTransition.tsx";
import { NotFound } from "./pages/NotFound.tsx";
import { defaultBackground, sitePages } from "./pages.ts";

function findPageIndex(pathname: string) {
  return sitePages.findIndex(({ path }) => matchPath(path, pathname));
}

// Unknown pages count as coming after the last one.
function getPosition(pathname: string) {
  const index = findPageIndex(pathname);
  return index === -1 ? sitePages.length : index;
}

function App() {
  const { pathname } = useLocation();
  const currentPage = sitePages[findPageIndex(pathname)];

  return (
    <>
      <Background look={currentPage?.background ?? defaultBackground} />
      <Navbar />
      <PageTransition getPosition={getPosition}>
        {(location) => (
          <>
            <Routes location={location}>
              {sitePages.map(({ path, component: Page }) => (
                <Route key={path} path={path} element={<Page />} />
              ))}
              <Route path="*" element={<NotFound />} />
            </Routes>
            <Footer />
          </>
        )}
      </PageTransition>
    </>
  );
}

export default App;
