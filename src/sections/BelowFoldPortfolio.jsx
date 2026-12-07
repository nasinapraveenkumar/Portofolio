import { memo } from "react";
import { About } from "@/sections/About";
import { Skills } from "@/sections/Skills";
import { Projects } from "@/sections/Projects";
import { Experience } from "@/sections/Experience";
import { Education } from "@/sections/Education";
import { Certifications } from "@/sections/Certifications";
import { Achievements } from "@/sections/Achievements";
import { Services } from "@/sections/Services";
import { Testimonials } from "@/sections/Testimonials";
import { Contact } from "@/sections/Contact";
import { Footer } from "@/layout/Footer";

export const BelowFoldPortfolio = memo(function BelowFoldPortfolio({
  belowFoldSections,
  portfolio,
}) {
  const {
    profile,
    settings,
    skills = [],
    projects = [],
    experience = [],
    education = [],
    certifications = [],
    achievements = [],
    services = [],
    testimonials = [],
    socialLinks = [],
  } = portfolio || {};

  const renderSection = (key) => {
    switch (key) {
      case "about":
        return <About key="about" profile={profile} />;
      case "skills":
        return <Skills key="skills" skills={skills} />;
      case "projects":
        return <Projects key="projects" projects={projects} />;
      case "experience":
        return <Experience key="experience" experience={experience} />;
      case "education":
        return <Education key="education" education={education} />;
      case "certifications":
        return <Certifications key="certifications" certifications={certifications} />;
      case "achievements":
        return <Achievements key="achievements" achievements={achievements} />;
      case "services":
        return <Services key="services" services={services} />;
      case "testimonials":
        return <Testimonials key="testimonials" testimonials={testimonials} />;
      case "contact":
        return (
          <Contact
            key="contact"
            profile={profile}
            socialLinks={socialLinks}
          />
        );
      default:
        return null;
    }
  };

  return (
    <>
      {belowFoldSections.map((sec) => renderSection(sec.key))}
      <Footer settings={settings} socialLinks={socialLinks} />
    </>
  );
});
