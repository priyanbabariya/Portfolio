import { BlockCube } from "@/components/home/block-cube";
import { CopyEmail } from "@/components/home/copy-email";
import { ProjectArt } from "@/components/home/project-art";
import { StretchText } from "@/components/home/stretch-text";
import { WorkList } from "@/components/home/work-list";
import { DATA } from "@/data/resume";
import Image from "next/image";
import { Fragment } from "react";

const [FIRST_NAME, LAST_NAME] = DATA.name.split(" ");
const HALF = Math.ceil(DATA.skills.length / 2);
const SKILL_ROWS = [DATA.skills.slice(0, HALF), DATA.skills.slice(HALF)];

export default function Page() {
  const { email, social } = DATA.contact;

  return (
    <main className="home">
      <section id="hero" className="hero">
        <header className="hero-top">
          <p>
            Blockchain Developer
            <br />
            Solidity &amp; Solana
          </p>
          <nav aria-label="Sections">
            <a href="#about">About</a>
            <a href="#work">Work</a>
            <a href="#projects">Projects</a>
            <a href="#contact">Contact</a>
          </nav>
        </header>
        <BlockCube />
        <h1 className="hero-name">
          <StretchText text={FIRST_NAME} />{" "}
          <StretchText text={LAST_NAME} phase={1.6} />
        </h1>
      </section>

      <section id="skills" className="tape" aria-label="Skills">
        <h2 className="sr-only">Skills</h2>
        {SKILL_ROWS.map((row, i) => (
          <div className="tape-row" key={i}>
            {[0, 1, 2, 3].map((copy) => (
              <ul key={copy} aria-hidden={copy > 0 || undefined}>
                {row.map((skill) => (
                  <li key={skill}>{skill}</li>
                ))}
              </ul>
            ))}
          </div>
        ))}
      </section>

      <section id="about" className="about">
        <div className="portrait">
          <div className="portrait-back" />
          <div className="portrait-photo">
            <Image
              src={DATA.avatarUrl}
              alt={`${DATA.name} standing in front of a mountain valley`}
              fill
              sizes="(max-width: 860px) 80vw, 36vw"
            />
          </div>
        </div>
        <div className="about-text">
          <h2>About</h2>
          <p>
            {DATA.summary.split(" ").map((word, i) => (
              <Fragment key={i}>
                <span>{word}</span>{" "}
              </Fragment>
            ))}
          </p>
        </div>
      </section>

      <section id="work" className="work">
        <h2 className="title">Work experience</h2>
        <WorkList
          jobs={DATA.work.map((job) => ({
            company: job.company,
            title: job.title,
            href: job.href,
            logoUrl: job.logoUrl,
            period: `${job.start} – ${job.end ?? "Present"}`,
            points: job.description.split("\n").map((p) => p.replace(/^•\s*/, "")),
          }))}
        />
      </section>

      <section id="projects" className="projects">
        <h2 className="title">Projects</h2>
        {DATA.projects.map((project, i) => (
          <article
            key={project.title}
            className="project"
            style={{ "--n": i } as React.CSSProperties}
          >
            <div className="project-text">
              <h3>{project.title.replaceAll("-", " ")}</h3>
              <p>{project.description}</p>
              <ul className="tags">
                {project.technologies.map((tech) => (
                  <li key={tech}>{tech}</li>
                ))}
              </ul>
              <p className="project-links">
                {project.links.map((link) => (
                  <a
                    key={link.href}
                    className="pill"
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${project.title} source on GitHub`}
                  >
                    {link.icon}
                    {link.type}
                  </a>
                ))}
              </p>
            </div>
            <ProjectArt title={project.title} />
          </article>
        ))}
      </section>

      <section id="contact" className="contact">
        <h2 className="title">Get in touch</h2>
        <a className="contact-email" href={`mailto:${email}`}>
          <StretchText text={email} />
        </a>
        <div className="contact-links">
          <CopyEmail email={email} />
          {Object.values(social)
            .filter((s) => s.navbar)
            .map((s) => (
              <a key={s.name} className="pill" href={s.url} target="_blank" rel="noopener noreferrer">
                {s.name}
              </a>
            ))}
        </div>
      </section>
    </main>
  );
}
