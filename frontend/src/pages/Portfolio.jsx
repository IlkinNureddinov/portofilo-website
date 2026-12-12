import { useEffect, useState } from "react";
import { ArrowUpRight, Github, Linkedin, Mail, MapPin, Download, Terminal, Server, Network, ShieldCheck, Cloud, Send, ExternalLink } from "lucide-react";
import { api, assetUrl } from "../lib/api";
import SectionTitle from "../components/SectionTitle";

const icons = [Terminal, Server, Network, ShieldCheck, Cloud];

export default function Portfolio({ data }) {
  const { profile = {}, projects = [], experience = [], skills = [], certifications = [], education = [] } = data;
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [cvPath, setCvPath] = useState("");

  useEffect(() => {
    api.get("/cv").then(r => setCvPath(r.path)).catch(() => {});
  }, []);

  const update = e => setForm({ ...form, [e.target.name]: e.target.value });

  async function sendMessage(e) {
    e.preventDefault();
    setBusy(true);
    setStatus("");
    try {
      await api.post("/contact", form);
      setStatus("Message sent. Thank you for reaching out.");
      setForm({ name: "", email: "", subject: "", message: "" });
    } catch (err) {
      setStatus(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="site-shell">
      <header className="topbar">
        <a className="brand" href="#home"><span className="brand-mark">IN</span><span>nuraddinov<span className="brand-dot">.cloud</span></span></a>
        <nav>
          <a href="#about">About</a><a href="#experience">Experience</a><a href="#skills">Skills</a><a href="#projects">Projects</a><a href="#contact">Contact</a>
        </nav>
        <a className="nav-cta" href="#contact">Let’s talk <ArrowUpRight size={15} /></a>
      </header>

      <main>
        <section className="hero section-wrap" id="home">
          <div className="hero-copy">
            <div className="availability"><span className="pulse" /> SYSTEMS · LINUX · DEVOPS</div>
            <p className="hero-kicker">Hello, I’m</p>
            <h1>{profile.name || "Ilkin Nuraddinov"}<span>.</span></h1>
            <h2>{profile.title || "Systems Administrator | Junior DevOps Engineer"}</h2>
            <p className="hero-summary">{profile.summary}</p>
            <div className="hero-actions">
              <a className="btn btn-primary" href="#projects">Explore my work <ArrowUpRight size={17} /></a>
              {cvPath && <a className="btn btn-outline" href={assetUrl(cvPath)} target="_blank" rel="noreferrer"><Download size={16} /> Download CV</a>}
            </div>
            <div className="hero-meta"><span><MapPin size={15} /> {profile.location}</span><span><span className="meta-dot" /> Open to opportunities</span></div>
          </div>
          <div className="hero-visual">
            <div className="orb orb-one" /><div className="orb orb-two" />
            <div className="terminal-card">
              <div className="terminal-top"><div className="window-dots"><i /><i /><i /></div><span>infra@nuraddinov:~</span><span className="terminal-lock">● ONLINE</span></div>
              <div className="terminal-body">
                <p><span className="term-muted">01</span> <span className="term-green">$</span> whoami</p>
                <p className="term-output">systems-engineer</p>
                <p><span className="term-muted">02</span> <span className="term-green">$</span> cat focus.txt</p>
                <p className="term-output">Linux · Infrastructure</p><p className="term-output">Automation · Cloud</p>
                <p><span className="term-muted">03</span> <span className="term-green">$</span> systemctl status</p>
                <div className="status-line"><span className="status-check">●</span> infrastructure.service <b>active</b></div>
                <div className="status-line"><span className="status-check">●</span> automation.service <b>active</b></div>
                <p className="terminal-cursor">_</p>
              </div>
            </div>
            <div className="floating-chip chip-a"><Server size={15} /> Server Operations</div>
            <div className="floating-chip chip-b"><Terminal size={15} /> Linux First</div>
            <div className="visual-grid" />
          </div>
          <div className="hero-bottom"><span>SCROLL TO EXPLORE</span><div className="scroll-line" /><span>01 / 05</span></div>
        </section>

        <section className="section-wrap section-block" id="about">
          <SectionTitle eyebrow="01 / ABOUT" title="Building reliable systems." text="A hands-on approach to infrastructure, operations and automation." />
          <div className="about-grid">
            <div className="about-text"><p>{profile.about}</p><p className="muted">{profile.availability}</p>
              <div className="social-row">
                {profile.linkedin && <a href={profile.linkedin} target="_blank" rel="noreferrer"><Linkedin size={17} /> LinkedIn <ExternalLink size={13} /></a>}
                {profile.github && <a href={profile.github} target="_blank" rel="noreferrer"><Github size={17} /> GitHub <ExternalLink size={13} /></a>}
                {profile.email && <a href={`mailto:${profile.email}`}><Mail size={17} /> Email <ExternalLink size={13} /></a>}
              </div>
            </div>
            <div className="stat-grid">
              <div className="stat-card"><strong>RHCSA</strong><span>Red Hat Certified</span></div>
              <div className="stat-card"><strong>Linux</strong><span>Systems administration</span></div>
              <div className="stat-card"><strong>HPE</strong><span>Enterprise server hardware</span></div>
              <div className="stat-card"><strong>CI/CD</strong><span>Automation mindset</span></div>
            </div>
          </div>
        </section>

        <section className="section-wrap section-block" id="experience">
          <SectionTitle eyebrow="02 / EXPERIENCE" title="Where I’ve worked." text="Infrastructure support, server operations and cross-border technical delivery." />
          <div className="timeline">
            {experience.map((item, i) => <article className="timeline-item" key={item.id || i}>
              <div className="timeline-marker">{String(i + 1).padStart(2, "0")}</div>
              <div className="timeline-content">
                <div className="timeline-head"><div><h3>{item.role}</h3><h4>{item.company}</h4></div><span className="period">{item.period}</span></div>
                <p className="muted location">{item.location}</p>
                <ul>{(item.description || []).map((line, idx) => <li key={idx}>{line}</li>)}</ul>
              </div>
            </article>)}
          </div>
        </section>

        <section className="section-wrap section-block" id="skills">
          <SectionTitle eyebrow="03 / TOOLKIT" title="Technologies I work with." text="A practical toolkit across operating systems, infrastructure and automation." />
          <div className="skills-grid">
            {skills.map((group, i) => {
              const Icon = icons[i % icons.length];
              return <article className="skill-card" key={group.id || i}><div className="skill-icon"><Icon size={20} /></div><h3>{group.category}</h3><div className="tag-list">{(group.items || []).map(item => <span key={item}>{item}</span>)}</div></article>;
            })}
          </div>
        </section>

        <section className="section-wrap section-block" id="projects">
          <SectionTitle eyebrow="04 / SELECTED WORK" title="Projects & experiments." text="Practical work that connects infrastructure concepts with real implementation." />
          <div className="projects-grid">
            {projects.map((project, i) => <article className="project-card" key={project.id || i}>
              <div className="project-top"><span className="project-index">PROJECT / {String(i + 1).padStart(2, "0")}</span><span className="project-icon"><Terminal size={19} /></span></div>
              <h3>{project.title}</h3><p>{project.description}</p>
              <div className="tag-list">{(project.tech || []).map(t => <span key={t}>{t}</span>)}</div>
              {project.link && <a className="project-link" href={project.link} target="_blank" rel="noreferrer">View project <ArrowUpRight size={16} /></a>}
            </article>)}
          </div>
        </section>

        <section className="section-wrap section-block credentials">
          <div><SectionTitle eyebrow="05 / CREDENTIALS" title="Learning never stops." /></div>
          <div className="credential-columns">
            <div><h3 className="subheading">Certifications</h3>{certifications.map((c, i) => <div className="credential-row" key={c.id || i}><div className="credential-symbol"><ShieldCheck size={18} /></div><div><b>{c.name}</b><span>{c.issuer} · {c.date}</span><small>{c.details}</small></div></div>)}</div>
            <div><h3 className="subheading">Education</h3>{education.map((e, i) => <div className="credential-row" key={e.id || i}><div className="credential-symbol"><Cloud size={18} /></div><div><b>{e.degree}</b><span>{e.institution}</span><small>{e.period} · {e.location}</small><small>{e.details}</small></div></div>)}</div>
          </div>
        </section>

        <section className="section-wrap contact-section" id="contact">
          <div className="contact-copy"><span className="eyebrow">06 / CONTACT</span><h2>Let’s build something<br /><em>reliable.</em></h2><p>Have an opportunity or a project in mind? Send me a message.</p>
            <a className="contact-email" href={`mailto:${profile.email}`}><Mail size={18} /> {profile.email}</a>
            <p className="muted">{profile.phone}</p>
          </div>
          <form className="contact-form" onSubmit={sendMessage}>
            <div className="form-row"><label>Your name<input name="name" value={form.name} onChange={update} required placeholder="John Doe" /></label><label>Email address<input name="email" type="email" value={form.email} onChange={update} required placeholder="john@example.com" /></label></div>
            <label>Subject<input name="subject" value={form.subject} onChange={update} placeholder="Opportunity / project" /></label>
            <label>Message<textarea name="message" value={form.message} onChange={update} required rows="5" placeholder="Tell me a little about it..." /></label>
            <button className="btn btn-primary" disabled={busy}>{busy ? "Sending..." : "Send message"} <Send size={16} /></button>
            {status && <p className="form-status">{status}</p>}
          </form>
        </section>
      </main>

      <footer className="footer section-wrap"><a className="brand" href="#home"><span className="brand-mark">IN</span><span>nuraddinov<span className="brand-dot">.cloud</span></span></a><span>© {new Date().getFullYear()} Ilkin Nuraddinov. Built with purpose.</span><a href="#home">Back to top ↑</a></footer>
    </div>
  );
}
