import { useEffect } from "react";
import { Link, Navigate, Routes, Route, useLocation, useMatch, useNavigationType } from "react-router-dom";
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
import Semester from "./pages/Semester";
import GateCse, { resourceRoutes } from "./components/GateCse/GateCse";
import PageHead from "./components/PageHead";
import { pageFor } from "./seo";

export default function App({ catalog, snapshot }) {
  const location = useLocation();
  const navigationType = useNavigationType();
  const path = location.pathname.toLowerCase().replace(/\/+$/, "") || "/";
  const isSubject = useMatch("/subject/:slug");
  const legacyGate = resourceRoutes.find(route => route.path === "/gate" + location.hash.slice(1));

  useEffect(() => {
    if (navigationType !== "POP" && !location.hash) window.scrollTo(0, 0);
  }, [location, navigationType]);

  const routes = (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/about" element={<About />} />
      <Route path="/years" element={<Years />} />
      <Route path="/year/:year" element={<Subjects key={path} catalog={catalog} />} />
      <Route path="/semester/:number" element={<Semester />} />
      <Route path="/subject/:slug" element={<Subject key={path} snapshot={snapshot} />} />
      <Route path="/admin" element={<Admin />} />
      <Route path="/skills" element={<AllSkills />} />
      <Route path="/gate" element={legacyGate ? <Navigate to={legacyGate.path} replace /> : <Gate />} />
      {resourceRoutes.map(route => (
        <Route key={route.path} path={route.path} element={<GateCse route={route} />} />
      ))}
      <Route path="/skills/:skillId" element={<SkillDetail />} />
      <Route path="/contact" element={<SupportForm />} />
      <Route path="/request-notes" element={<SupportForm />} />
      <Route path="/report-issue" element={<SupportForm />} />
      <Route path="*" element={<><h1>Page not found</h1><Link to="/" className="link">Back to home</Link></>} />
    </Routes>
  );

  return (
    <>
      {!isSubject && <PageHead page={pageFor(path)} />}
      <div className="blob b1" /><div className="blob b2" />
      <Navbar />
      <main className="container">{routes}</main>
      <Footer />
    </>
  );
}
