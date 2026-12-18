import { useLayoutEffect, useRef } from "react";
import { Link, matchRoutes, useLocation } from "react-router-dom";
import GateCse, { resourceRoutes } from "../components/GateCse/GateCse";

const GATE_RESOURCES = [


    {
        name: "NPTEL GATE Preparation",
        href: "https://gate.nptel.ac.in/",
        logo: "/logos/nptel.png",
        desc: "Free GATE preparation lectures, study materials and practice questions.",
    },
    {
        name: "NPTEL Mock Tests",
        href: "https://gate.nptel.ac.in/exam.html",
        logo: "/logos/nptel.png",
        desc: "Free GATE mock tests and practice test schedules.",
    },
    {
        name: "NPTEL GATE YouTube",
        href: "https://www.youtube.com/@NPTELGATEPreparation",
        logo: "/logos/youtube.svg",
        desc: "Free subject-wise GATE video lectures and preparation guidance.",
    },


];
const STUDY_RESOURCES = [
    {
        id: 1,
        name: "ASPIRANT GATE CSE (ENGLISH)",
        platform: "Telegram",
        branch: "CSE",
        href: "https://t.me/Gate_cse_2026",
        logo: "/logos/telegram.png",
        desc: "PW ",
    },
    {
        id: 2,
        name: "Parakram 2.0 CSE 2025 batch ",
        platform: "Telegram",
        branch: "CSE",
        href: "https://t.me/+y18nwkMwsbA1OTdl",
        logo: "/logos/telegram.png",
        desc: "PW ",
    },
    {
        id: 3,
        name: "GATE Wallah CS & DA",
        platform: "Telegram",
        branch: "CSE",
        href: "https://t.me/Gwcomsciandinfo",
        logo: "/logos/telegram.png",
        desc: "PW ",
    },
    {
        id: 4,
        name: "AKKI STUDY X learning hubs",
        platform: "Web App",
        branch: "For All Branches",
        href: "https://akkistudyx.in/app",
        logo: "/logos/Akki.webp",
        desc: "All Platform Available ",
    },

]

export default function GateResource() {

    const { hash } = useLocation();
    const route = matchRoutes(resourceRoutes, hash.slice(1))?.[0].route;
    const exploreLink = useRef(null);
    const wasOpen = useRef(false);

    useLayoutEffect(() => {
        if (!route && wasOpen.current) {
            exploreLink.current.focus({ preventScroll: true });
            exploreLink.current.scrollIntoView({ block: "center" });
        }
        wasOpen.current = Boolean(route);
    }, [route]);

    if (route) return <GateCse route={route} />;

    return (
        <>
            <section className="gc-promo" aria-labelledby="gc-promo-title">




                <div>
                    <h2 id="gc-promo-title">GATE CSE  study resources </h2>
                    <p>Find lectures by subject, practise with past papers and see which textbook chapters to read.</p>
                </div>
                <Link ref={exploreLink} className="btn" to="#/resources">
                    Explore resources <span aria-hidden="true">→</span>
                </Link>
            </section>
            <PreparationLinks />
        </>
    );
}

const PreparationLinks = () => {
    return (
        <>
            <div
                style={{
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "center",
                    alignItems: "center",
                    marginTop: "120px",
                }}
            >
                <h2>Free GATE Preparation Resources</h2>

                <p style={{ textAlign: "center", marginBottom: "30px" }}>
                    Explore free lectures, official syllabus, mock tests
                    and study materials to prepare for GATE.
                </p>

                <div className="grid four">
                    {GATE_RESOURCES.map((p) => (
                        <a
                            key={p.name}
                            href={p.href}
                            className="card glass"
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            <div className="chip chip-logo">
                                <img src={p.logo} alt={`${p.name} Logo`} />
                            </div>

                            <h3>{p.name}</h3>

                            <p>{p.desc}</p>

                            <span className="link">
                                Explore Resource ↗
                            </span>
                        </a>
                    ))}
                </div>
            </div>


            <section style={{ marginTop: "100px" }}>
                <h2 style={{ textAlign: "center", marginBottom: "40px" }}>
                    Community & Study Resources
                </h2>

                <div className="grid four">
                    {STUDY_RESOURCES.map((resource) => (
                        <div key={resource.id} className="card glass">

                            <div className="chip chip-icon">
                                <img
                                    src={resource.logo}
                                    alt={`${resource.platform} Logo`}
                                />
                            </div>

                            <h4>{resource.name}</h4>

                            <span>{resource.platform}</span>

                            <p>{resource.desc}</p>

                            {resource.href ? (
                                <a
                                    href={resource.href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="link"
                                >
                                    Access Resource ↗
                                </a>
                            ) : (
                                <span>Coming Soon</span>
                            )}

                        </div>
                    ))}
                </div>
            </section>
        </>
    );
};
