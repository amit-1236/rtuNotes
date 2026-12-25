import { useLayoutEffect, useRef } from "react";
import { Routes, Route, useLocation, useNavigationType } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import About from "./pages/About";
import Subjects from "./pages/Subjects";
import Subject from "./pages/Subject";
import Admin from "./pages/Admin";
import Years from "./components/Years";
import AllSkills from "./pages/AllSkills";
import Gate from "./pages/Gate";
import SupportForm from "./components/SupportForm";
import SkillDetail from "./pages/SkillDetail";

export default function App() {
  const location = useLocation();
  const navigationType = useNavigationType();
  const previousPath = useRef(location.pathname);

  // The footer and the About resource links can both be well below the fold.
  useLayoutEffect(() => {
    const aboutNavigation = location.pathname === "/about" || previousPath.current === "/about";
    previousPath.current = location.pathname;
    if (aboutNavigation && navigationType !== "POP" && !location.hash) window.scrollTo(0, 0);
  }, [location, navigationType]);

  const routes = (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/about" element={<About />} />
      <Route path="/Years" element={<Years />} />
      <Route path="/year/:year" element={<Subjects />} />
      <Route path="/subject/:slug" element={<Subject />} />
      <Route path="/admin" element={<Admin />} />
      <Route path="/skills" element={<AllSkills />} />
      <Route path="/gate" element={<Gate />} />
      <Route path="/skills/:skillId" element={<SkillDetail />} />
      <Route path="/contact" element={<SupportForm />} />
      <Route path="/request-notes" element={<SupportForm />} />
      <Route path="/report-issue" element={<SupportForm />} />

    </Routes>
  );


  return (
    <>
      <div className="blob b1" /><div className="blob b2" />
      <Navbar />
      <main className="container">{routes}</main>
      <Footer />
    </>
  );
}
