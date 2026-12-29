import { Link } from "react-router-dom";
import { skillPaths } from "../data/skillsData";

export default function AllSkills() {
    return (
        <section className="skill-section">

            <div className="section-heading">
                <span className="section-label">
                    LEVEL UP YOUR SKILLS
                </span>

                <h1 className="section-title">
                    Free online courses <span className="grad">for tech skills</span>
                </h1>
                <p>
                    Choose AI and machine learning, web development, DSA, data science or cybersecurity. Start a free course and try a small project.
                </p>
            </div>

            <div className="grid three">
                {skillPaths.map((skill) => (
                    <div className="card glass skill-card" key={skill.id}>

                        <div className="skill-icon">
                            {skill.icon}
                        </div>

                        <h3>{skill.title}</h3>

                        <p>{skill.description}</p>

                        <div className="skill-tags">
                            {skill.tags.map((tag) => (
                                <span className="skill-tag" key={tag}>
                                    {tag}
                                </span>
                            ))}
                        </div>

                        <div className="skill-footer">
                            <small>{skill.level}</small>

                            <Link
                                to={`/skills/${skill.id}`}
                                aria-label={`View ${skill.title} course`}
                                className="link"
                            >
                                View course →
                            </Link>
                        </div>

                    </div>
                ))}
            </div>

        </section>
    )
}
