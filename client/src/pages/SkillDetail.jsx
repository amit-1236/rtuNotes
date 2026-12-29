import { Link, useParams } from "react-router-dom";
import { skillPaths } from "../data/skillsData";

export default function SkillDetail() {
    const { skillId } = useParams();
    const skill = skillPaths.find((item) => item.id === skillId);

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
                <h1 className="section-title">
                    Free <span className="grad">{skill.title}</span> course
                </h1>
                <p>{skill.course.description}</p>
            </div>

            <section className="study-panel glass">
                <div>
                    <p className="subject-eyebrow">{skill.course.provider}</p>
                    <h2>{skill.course.title}</h2>
                    <a href={skill.course.href} className="link" target="_blank" rel="noopener noreferrer">
                        Start the free course ↗
                    </a>
                    <p className="muted">Certificates or graded assessments may cost extra.</p>
                </div>
                <div>
                    <h2>Project idea</h2>
                    <p>{skill.course.project}</p>
                </div>
            </section>

            <h2>Community resources</h2>
            <div className="grid three">
                {skill.resources.map((res) => (
                    <a
                        key={res.title}
                        href={res.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="card glass"
                    >
                        <span className="skill-tag">Telegram{res.platform && ` · ${res.platform}`}</span>
                        <h3>{res.title}</h3>
                        <p>{res.desc}</p>
                        <span className="link">Open Resource ↗</span>
                    </a>
                ))}
            </div>
        </section>
    );
}
