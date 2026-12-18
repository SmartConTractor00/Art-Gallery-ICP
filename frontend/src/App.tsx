import { Route, Routes, useLocation } from "react-router";
import { Background } from "./components/Background.tsx";
import { Footer } from "./components/Footer.tsx";
import { Navbar } from "./components/Navbar.tsx";
import { PageTransition } from "./components/PageTransition.tsx";
import { NotFound } from "./pages/NotFound.tsx";
import { defaultBackground, findPageIndex, sitePages } from "./pages.ts";

// Unknown pages count as coming after the last one.
function getPosition(pathname: string) {
  const index = findPageIndex(pathname);
  return index === -1 ? sitePages.length : index;
}

function getPathAt(position: number) {
  return sitePages[position]?.path;
}

function App() {
  const { pathname } = useLocation();
  const currentPage = sitePages[findPageIndex(pathname)];

  return (
    <>
      <Background look={currentPage?.background ?? defaultBackground} />
      <Navbar />
      <PageTransition getPosition={getPosition} getPathAt={getPathAt}>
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
