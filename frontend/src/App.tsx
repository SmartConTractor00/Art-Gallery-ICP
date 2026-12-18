import { Route, Routes, useLocation } from "react-router";
import { Background } from "./components/Background.tsx";
import { Footer } from "./components/Footer.tsx";
import { Navbar } from "./components/Navbar.tsx";
import { PageTransition } from "./components/PageTransition.tsx";
import { CollectionPage } from "./pages/CollectionPage.tsx";
import { NotFound } from "./pages/NotFound.tsx";
import { defaultBackground, findPageIndex, sitePages } from "./pages.ts";

// Pages below a main page come right after it, unknown pages after the last.
function getPosition(pathname: string) {
  const index = findPageIndex(pathname);
  if (index === -1) return sitePages.length;
  return pathname === sitePages[index].path ? index : index + 0.5;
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
              <Route path="/collections/:id" element={<CollectionPage />} />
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
