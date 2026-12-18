import { Route, Routes } from "react-router";
import { Footer } from "./components/Footer.tsx";
import { Navbar } from "./components/Navbar.tsx";
import { NotFound } from "./pages/NotFound.tsx";
import { sitePages } from "./pages.ts";

function App() {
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
