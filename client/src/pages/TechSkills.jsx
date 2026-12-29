
import { Link } from "react-router-dom";

import { skillPaths } from "../data/skillsData";

const photos = {
  "web-development": "1498050108023-c5249f4df085",
  "ai-ml": "1677442136019-21780ecad995",
  dsa: "1555949963-ff9fe0c870eb",
  cybersecurity: "1451187580459-43490279c0fa",
};

export default function TechSkills() {
    return (
        <section className="tech-skills-section">

            <div className="tech-heading">
                <h3>LEARN • BUILD • GROW</h3>
                <h2>Free tech courses</h2>
                <p>
                    Pick a subject to find a free course and a project you can try.
                </p>
            </div>

            <div className="tech-skills-grid">

                {skillPaths.filter(skill => photos[skill.id]).map((skill) => (
                    <Link className="tech-skill-card" to={`/skills/${skill.id}`} key={skill.id}>

                        <div className="tech-skill-image">
                            <img
                                src={`https://images.unsplash.com/photo-${photos[skill.id]}?w=900`}
                                alt=""
                                loading="lazy"
                            />
                        </div>

                        <div className="tech-skill-content">
                            <h3>{skill.title}</h3>
                            <p>{skill.description}</p>
                        </div>

                    </Link>
                ))}

            </div>

            <div className="explore-all-skills">
                <Link to="/skills" className="explore-skills-btn">
                    All free courses →
                </Link>
            </div>

        </section>
    );
}
