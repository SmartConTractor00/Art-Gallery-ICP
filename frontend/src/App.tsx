import { Route, Routes, useLocation } from "react-router";
import { Background } from "./components/Background.tsx";
import { Footer } from "./components/Footer.tsx";
import { Navbar } from "./components/Navbar.tsx";
import { PageTransition } from "./components/PageTransition.tsx";
import {
  ARTWORK_ROUTE,
  findCollectionByPath,
  getArtworkPath,
  getNeighbourArtwork,
  isArtworkPath,
} from "./content/artworkPaths.ts";
import { ArtworkPage } from "./pages/ArtworkPage.tsx";
import { CollectionPage } from "./pages/CollectionPage.tsx";
import { NotFound } from "./pages/NotFound.tsx";
import { defaultBackground, findPageIndex, sitePages } from "./pages.ts";

// Pages below a main page come right after it, unknown pages after the last.
function getPosition(pathname: string) {
  const index = findPageIndex(pathname);
  if (index === -1) return sitePages.length;
  return pathname === sitePages[index].path ? index : index + 0.5;
}

/** The page that a swipe leads to: the next artwork or the next main page. */
function getNeighbour(pathname: string, step: 1 | -1) {
  if (!isArtworkPath(pathname)) {
    return sitePages[getPosition(pathname) + step]?.path;
  }
  const collection = findCollectionByPath(pathname);
  const piece = getNeighbourArtwork(pathname, step);
  return collection && piece && getArtworkPath(collection.id, piece.id);
}

/** A collection and its artworks change into each other instead of sliding. */
function staysInPlace(from: string, to: string) {
  const collection = findCollectionByPath(from);
  return collection !== undefined && collection === findCollectionByPath(to);
}

function App() {
  const { pathname } = useLocation();
  const currentPage = sitePages[findPageIndex(pathname)];

  return (
    <>
      <Background look={currentPage?.background ?? defaultBackground} />
      <Navbar />
      <PageTransition
        getPosition={getPosition}
        getNeighbour={getNeighbour}
        staysInPlace={staysInPlace}
      >
        {(location) => (
          <>
            <Routes location={location}>
              {sitePages.map(({ path, component: Page }) => (
                <Route key={path} path={path} element={<Page />} />
              ))}
              <Route path="/collections/:id" element={<CollectionPage />} />
              <Route path={ARTWORK_ROUTE} element={<ArtworkPage />} />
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
