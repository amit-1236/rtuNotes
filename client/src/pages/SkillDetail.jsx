import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { skillPaths } from "../data/skillsData";

export default function SkillDetail() {
    const { skillId } = useParams();
    const skill = skillPaths.find((item) => item.id === skillId);

    useEffect(() => {
        window.scrollTo(0, 0);
    }, [skillId]);

    if (!skill) {
        return (
            <section className="skill-section">
                <Link to="/skills" className="back">← Back to All Skills</Link>
                <h1>Skill not found</h1>
                <p className="muted">Choose a valid skill path from the skills page.</p>
            </section>
        );
    }

    return (
        <section className="skill-section">
            <Link to="/skills" className="back">← Back to All Skills</Link>

            <div className="section-heading">
                <span className="section-label">{skill.level}</span>
                <h2 className="section-title">
                    {skill.icon} <span className="grad">{skill.title}</span> Resources
                </h2>
                <p>{skill.description}</p>
            </div>

            <div className="grid three">
                {skill.resources.map((res) => (
                    <a
                        key={res.title}
                        href={res.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="card glass"
                    >
                        <span className="skill-tag">{res.type} · {res.platform}</span>
                        <h3>{res.title}</h3>
                        <p>{res.desc}</p>
                        <span className="link">Open Resource ↗</span>
                    </a>
                ))}
            </div>
        </section>
    );
}