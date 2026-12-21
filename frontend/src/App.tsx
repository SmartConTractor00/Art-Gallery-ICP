import { Route, Routes, useLocation } from "react-router";
import { Background } from "./components/Background.tsx";
import { Footer } from "./components/Footer.tsx";
import { Navbar } from "./components/Navbar.tsx";
import { PageTransition } from "./components/PageTransition.tsx";
import { ArtworkPage } from "./pages/ArtworkPage.tsx";
import { CollectionPage } from "./pages/CollectionPage.tsx";
import { ExperimentPage } from "./pages/ExperimentPage.tsx";
import { JournalPhotoPage } from "./pages/JournalPhotoPage.tsx";
import { JournalPostPage } from "./pages/JournalPostPage.tsx";
import { JourneyPhotoPage } from "./pages/JourneyPhotoPage.tsx";
import { NotFound } from "./pages/NotFound.tsx";
import { defaultBackground, findPageIndex, sitePages } from "./pages.ts";
import {
  ARTWORK_ROUTE,
  EXPERIMENT_ROUTE,
  findCollectionByPath,
  getNeighbourViewerPath,
  getParentPath,
  getPlace,
  isViewerPath,
  JOURNAL_PHOTO_ROUTE,
  JOURNAL_POST_ROUTE,
  JOURNEY_PHOTO_ROUTE,
} from "./paths.ts";

// Pages below a main page come right after it, and the deeper they are, the
// later: a journal photo after its post. Unknown pages come after the last.
function getPosition(pathname: string) {
  const index = findPageIndex(pathname);
  if (index === -1) return sitePages.length;
  const depth =
    pathname.split("/").filter(Boolean).length -
    sitePages[index].path.split("/").filter(Boolean).length;
  return index + 1 - 0.5 ** depth;
}

/** The page that a swipe leads to: the next image or the next main page. */
function getNeighbour(pathname: string, step: 1 | -1) {
  if (isViewerPath(pathname)) return getNeighbourViewerPath(pathname, step);
  return sitePages[getPosition(pathname) + step]?.path;
}

function staysInPlace(from: string, to: string) {
  // Going back from a photo or post to the page above slides, like leaving a
  // collection. Only artworks change back into their collection.
  if (to === getParentPath(from) && !findCollectionByPath(to)) return false;
  const place = getPlace(from);
  return place !== undefined && place === getPlace(to);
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
              <Route path={EXPERIMENT_ROUTE} element={<ExperimentPage />} />
              <Route path={JOURNAL_POST_ROUTE} element={<JournalPostPage />} />
              <Route path={JOURNAL_PHOTO_ROUTE} element={<JournalPhotoPage />} />
              <Route
                path={JOURNEY_PHOTO_ROUTE}
                element={<JourneyPhotoPage />}
              />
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
