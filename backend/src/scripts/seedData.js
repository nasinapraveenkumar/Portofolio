import { Admin } from "../models/Admin.js";
import { Profile } from "../models/Profile.js";
import { Skill } from "../models/Skill.js";
import { Project } from "../models/Project.js";
import { Experience } from "../models/Experience.js";
import { Education } from "../models/Education.js";
import { Certification } from "../models/Certification.js";
import { Achievement } from "../models/Achievement.js";
import { Service } from "../models/Service.js";
import { Testimonial } from "../models/Testimonial.js";
import { SocialLink } from "../models/SocialLink.js";
import { SiteSettings } from "../models/SiteSettings.js";
import { invalidatePortfolioCache } from "../utils/portfolioCache.js";

export const ensureSeeded = async ({ force = false } = {}) => {
  const envEmail = (process.env.ADMIN_EMAIL || "nasinapraveenkumar@gmail.com")
    .trim()
    .toLowerCase();

  const [
    adminCount,
    existingByEnv,
    settingsCount,
    profileCount,
    skillCount,
    projectCount,
    experienceCount,
    educationCount,
    certificationCount,
    achievementCount,
    testimonialCount,
    socialLinkCount,
    serviceCount,
  ] = await Promise.all([
    Admin.countDocuments(),
    Admin.findOne({ email: envEmail }).select("_id").lean(),
    SiteSettings.countDocuments(),
    Profile.countDocuments(),
    Skill.countDocuments(),
    Project.countDocuments(),
    Experience.countDocuments(),
    Education.countDocuments(),
    Certification.countDocuments(),
    Achievement.countDocuments(),
    Testimonial.countDocuments(),
    SocialLink.countDocuments(),
    Service.countDocuments(),
  ]);

  // 1. Seed initial Admin account from environment variables
  if (
    adminCount === 0 ||
    (!existingByEnv && process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD)
  ) {
    const password = process.env.ADMIN_PASSWORD || "Admin@Praveen2026!";
    const name = process.env.ADMIN_NAME || "Praveen Kumar";

    const passwordHash = await Admin.hashPassword(password);
    await Admin.create({ name, email: envEmail, passwordHash, role: "admin" });
    console.log(`Initial admin account created: ${envEmail}`);
  }

  // 2. Seed SiteSettings
  if (settingsCount === 0 || force) {
    await SiteSettings.findOneAndUpdate(
      { singletonKey: "main" },
      {
        singletonKey: "main",
        seo: {
          title: "Praveen Kumar | Full Stack Developer & CS Student",
          description:
            "Portfolio of Praveen Kumar — Computer Science student with a passion for Full Stack Development and Data Structures & Algorithms.",
          keywords: [
            "Praveen Kumar",
            "Full Stack Developer",
            "React",
            "Node.js",
            "MongoDB",
            "DSA",
            "Portfolio",
          ],
          ogImage: "/profile-photo.png",
          favicon: "/favicon.svg",
          canonicalUrl: "",
          robots: "index, follow",
          twitterHandle: "@praveen_nasina",
          siteName: "NPK.",
        },
        appearance: {
          theme: "dark",
          primaryColor: "#e4e4e7",
          secondaryColor: "#181a1f",
          accentColor: "#d4d4d8",
          fontFamily: "Inter",
          serifFont: "Playfair Display",
          backgroundStyle: "particles",
          animationsEnabled: true,
        },
        sections: [
          { key: "hero", label: "Hero", enabled: true, order: 0 },
          { key: "about", label: "About", enabled: true, order: 1 },
          { key: "skills", label: "Skills", enabled: true, order: 2 },
          { key: "projects", label: "Projects", enabled: true, order: 3 },
          { key: "experience", label: "Experience", enabled: true, order: 4 },
          { key: "education", label: "Education", enabled: true, order: 5 },
          { key: "certifications", label: "Certifications", enabled: true, order: 6 },
          { key: "achievements", label: "Achievements", enabled: true, order: 7 },
          { key: "services", label: "Services", enabled: true, order: 8 },
          { key: "testimonials", label: "Testimonials", enabled: true, order: 9 },
          { key: "contact", label: "Contact", enabled: true, order: 10 },
        ],
        navigationLinks: [
          { label: "About", href: "#about", enabled: true, order: 0 },
          { label: "Skills", href: "#skills", enabled: true, order: 1 },
          { label: "Projects", href: "#projects", enabled: true, order: 2 },
          { label: "Experience", href: "#experience", enabled: true, order: 3 },
          { label: "Testimonials", href: "#testimonials", enabled: true, order: 4 },
        ],
        footer: {
          brandText: "NPK",
          copyrightText: "Praveen Kumar · Creating Ideas into Reality",
          links: [
            { label: "About", href: "#about" },
            { label: "Projects", href: "#projects" },
            { label: "Experience", href: "#experience" },
            { label: "Contact", href: "#contact" },
          ],
        },
      },
      { upsert: true, new: true }
    );
  }

  // 3. Seed Profile (Hero, About, Contact, Resume)
  if (profileCount === 0 || force) {
    await Profile.findOneAndUpdate(
      { singletonKey: "main" },
      {
        singletonKey: "main",
        hero: {
          badgeText: "Computer Science Student • DSA Enthusiast",
          fullName: "Praveen Kumar",
          brandLogoText: "NPK",
          professionalTitle: "Full Stack Developer & CS Student",
          headlinePrefix: "Crafting",
          headlineHighlight: "digital",
          headlineMiddle: "experiences with",
          headlineSerif: "precision.",
          animatedTexts: ["precision.", "scalability.", "clean code."],
          shortIntroduction:
            "<p>Hi, I'm Praveen — a third-year Computer Science student with a passion for Full Stack Development and Data Structures &amp; Algorithms. I enjoy creating modern, user-friendly web applications and continuously improving my problem-solving skills.</p>",
          profileImage: "/profile-photo.png",
          backgroundImage: "/hero-bg.jpg",
          primaryButton: { text: "Contact Me", link: "#contact" },
          secondaryButton: { text: "Download CV", link: "", enabled: true },
          availabilityStatus: { isAvailable: true, text: "Available for work" },
          statsBadge: { value: "5+", label: "Years Exp.", enabled: true },
          showResumeButton: true,
          showSkillsMarquee: true,
        },
        about: {
          sectionTag: "About Me",
          heading: "Building the future,",
          headingAccent: "one component at a time.",
          description:
            "<p>I'm Praveen, a passionate Computer Science Engineering student currently pursuing my third year of B.Tech after completing my Diploma in Engineering. I have a strong interest in Full Stack Web Development, Data Structures &amp; Algorithms, and problem-solving. I enjoy building modern, responsive web applications using React, JavaScript, and other latest technologies. I'm continuously learning, improving my technical skills, and building real-world projects to prepare for software engineering and internship opportunities.</p><p>My interests lie in Full Stack Web Development, Data Structures &amp; Algorithms, and modern web technologies. I enjoy developing responsive, scalable web applications using React, JavaScript, Node.js, and MongoDB, while focusing on clean code, performance, and intuitive user experiences.</p><p>When I'm not coding, you'll find me exploring new technologies, contributing to open-source projects, or sharing knowledge with the developer community.</p>",
          profileImage: "/profile-photo.png",
          personalIntroduction:
            "Third-year B.Tech Computer Science Engineering student & Diploma graduate focused on Full Stack Development.",
          careerObjective:
            "My goal is to build innovative, user-friendly web applications while continuously learning, solving real-world problems, and growing as a software developer.",
          highlights: [
            {
              icon: "Code2",
              title: "Clean Code",
              description: "Writing maintainable, scalable code that stands the test of time.",
            },
            {
              icon: "Rocket",
              title: "Performance",
              description: "Optimizing for speed and delivering lightning-fast user experiences.",
            },
            {
              icon: "Users",
              title: "Collaboration",
              description: "Working closely with teams to bring ideas to life.",
            },
            {
              icon: "Lightbulb",
              title: "Innovation",
              description: "Staying ahead with the latest technologies and best practices.",
            },
          ],
          statistics: [
            { label: "Projects Built", value: "10+" },
            { label: "Core Technologies", value: "18+" },
          ],
          customFields: [
            { label: "Degree", value: "B.Tech in Computer Science & Engineering" },
            { label: "Location", value: "Nellore, Andhra Pradesh" },
          ],
        },
        contact: {
          sectionTag: "Get In Touch",
          heading: "Let's build",
          headingAccent: "something great.",
          description:
            "Have a project in mind? I'd love to hear about it. Send me a message and let's discuss how we can work together.",
          email: "nasinapraveenkumar@gmail.com",
          phone: "+91 9014085323",
          location: "Nellore",
          locationUrl:
            "https://www.google.com/maps/place/14%C2%B028'21.6%22N+80%C2%B008'44.6%22E/@14.472675,80.1431367,17z",
          availabilityTitle: "Currently Available",
          availabilityDescription:
            "I'm currently open to new opportunities and exciting projects. Whether you need a full-time engineer or a freelance consultant, let's talk!",
          isAvailable: true,
        },
        resume: {
          fileUrl: "",
          fileName: "",
          fileSize: 0,
          mimeType: "",
          downloadEnabled: true,
        },
        status: "published",
      },
      { upsert: true, new: true }
    );
  }

  // 4. Seed Skills (from existing Hero marquee)
  if (skillCount === 0 || force) {
    if (force) await Skill.deleteMany({});
    const initialSkills = [
      { name: "React", category: "Frontend", icon: "Atom", proficiency: 90, experienceLevel: "Advanced" },
      { name: "Next.js", category: "Frontend", icon: "Layers", proficiency: 82, experienceLevel: "Intermediate" },
      { name: "TypeScript", category: "Frontend", icon: "FileCode", proficiency: 80, experienceLevel: "Intermediate" },
      { name: "Tailwind CSS", category: "Frontend", icon: "Palette", proficiency: 92, experienceLevel: "Advanced" },
      { name: "Node.js", category: "Backend", icon: "Server", proficiency: 86, experienceLevel: "Advanced" },
      { name: "GraphQL", category: "Backend", icon: "Share2", proficiency: 74, experienceLevel: "Intermediate" },
      { name: "PostgreSQL", category: "Database", icon: "Database", proficiency: 78, experienceLevel: "Intermediate" },
      { name: "MongoDB", category: "Database", icon: "Database", proficiency: 88, experienceLevel: "Advanced" },
      { name: "Redis", category: "Database", icon: "Zap", proficiency: 70, experienceLevel: "Intermediate" },
      { name: "Prisma", category: "Backend", icon: "Boxes", proficiency: 75, experienceLevel: "Intermediate" },
      { name: "Docker", category: "DevOps & Cloud", icon: "Container", proficiency: 75, experienceLevel: "Intermediate" },
      { name: "AWS", category: "DevOps & Cloud", icon: "Cloud", proficiency: 70, experienceLevel: "Intermediate" },
      { name: "Vercel", category: "DevOps & Cloud", icon: "Triangle", proficiency: 85, experienceLevel: "Advanced" },
      { name: "Jest", category: "Testing & Tools", icon: "FlaskConical", proficiency: 75, experienceLevel: "Intermediate" },
      { name: "Cypress", category: "Testing & Tools", icon: "CheckSquare", proficiency: 72, experienceLevel: "Intermediate" },
      { name: "Figma", category: "Design & Tools", icon: "Figma", proficiency: 78, experienceLevel: "Intermediate" },
      { name: "Git", category: "Testing & Tools", icon: "GitBranch", proficiency: 90, experienceLevel: "Advanced" },
      { name: "GitHub Actions", category: "DevOps & Cloud", icon: "Workflow", proficiency: 76, experienceLevel: "Intermediate" },
    ].map((s, idx) => ({
      ...s,
      displayOrder: idx,
      isVisible: true,
      showInMarquee: true,
      status: "published",
    }));
    await Skill.insertMany(initialSkills);
  }

  // 5. Seed Projects (from existing Projects.jsx)
  if (projectCount === 0 || force) {
    if (force) await Project.deleteMany({});
    await Project.insertMany([
      {
        title: "Hospital management system",
        slug: "hospital-management-system",
        description:
          "<p>A full-stack Hospital Management System that enables patient registration, appointment booking, doctor management, billing, and secure medical record management, providing an efficient and user-friendly healthcare solution.</p>",
        thumbnail: "/projects/praveen1.png",
        images: ["/projects/praveen1.png"],
        technologies: ["Html", "Css", "Java Script"],
        liveUrl: "#",
        githubUrl: "#",
        category: "Full Stack",
        featured: true,
        projectStatus: "Completed",
        displayOrder: 0,
        status: "published",
      },
      {
        title: "AI Writing Assistant",
        slug: "ai-writing-assistant",
        description:
          "<p>An intelligent writing tool powered by GPT-4, helping users create better content faster.</p>",
        thumbnail: "/projects/project4.png",
        images: ["/projects/project4.png"],
        technologies: ["React", "OpenAI", "Python", "FastAPI"],
        liveUrl: "https://chatgpt.com/",
        githubUrl: "#",
        category: "AI & Web App",
        featured: true,
        projectStatus: "Completed",
        displayOrder: 1,
        status: "published",
      },
      {
        title: "E-Commerce Platform",
        slug: "e-commerce-platform",
        description:
          "<p>A full-featured e-commerce solution with inventory management, payment processing, and analytics dashboard.</p>",
        thumbnail: "/projects/project2.png",
        images: ["/projects/project2.png"],
        technologies: ["Next.js", "Stripe", "PostgreSQL", "Tailwind"],
        liveUrl: "#",
        githubUrl: "#",
        category: "Full Stack",
        featured: true,
        projectStatus: "Completed",
        displayOrder: 2,
        status: "published",
      },
      {
        title: "Project Management Tool",
        slug: "project-management-tool",
        description:
          "<p>A collaborative workspace for teams with real-time updates, task tracking, and integrations.</p>",
        thumbnail: "/projects/project3.png",
        images: ["/projects/project3.png"],
        technologies: ["Next.js", "Socket.io", "MongoDB", "Redis"],
        liveUrl: "#",
        githubUrl: "#",
        category: "Web Application",
        featured: false,
        projectStatus: "In Progress",
        displayOrder: 3,
        status: "draft",
      },
    ]);
  }

  // 6. Seed Experience
  if (experienceCount === 0 || force) {
    if (force) await Experience.deleteMany({});
    await Experience.insertMany([
      {
        companyName: "TVS Sundram Fasteners Limited",
        position: "System Operations Intern",
        employmentType: "Internship",
        location: "SriCity, Andhra Pradesh",
        companyLogo: "",
        startDate: "Nov 2024",
        endDate: "May 2025",
        currentlyWorking: false,
        description:
          "<p>Completed a 6-month internship in the System Operations department, supporting daily IT operations, troubleshooting system and network issues, assisting end users, monitoring infrastructure, and maintaining smooth business operations. Collaborated with technical teams to improve system reliability and operational efficiency.</p>",
        responsibilities: [
          "Supported daily IT & system operations",
          "Troubleshot network and hardware issues",
          "Monitored infrastructure and assisted end users",
        ],
        technologies: [
          "Windows",
          "Networking",
          "IT Support",
          "System Administration",
          "MS Office",
          "Hardware Troubleshooting",
        ],
        displayOrder: 0,
        status: "published",
      },
      {
        companyName: "Freelance & Client Solutions",
        position: "Full Stack Web Developer",
        employmentType: "Freelance",
        location: "Nellore / Remote",
        companyLogo: "",
        startDate: "Jul 2024",
        endDate: "Present",
        currentlyWorking: true,
        description:
          "<p>Designing and delivering end-to-end responsive web applications, dynamic CMS portfolios, and interactive dashboards for academic and small-business clients with an emphasis on fast load performance and clean UX.</p>",
        responsibilities: [
          "Built full-stack React + Node.js + MongoDB applications with role-based admin dashboards",
          "Optimized frontend bundles, WebP media delivery, and REST API response caching",
          "Managed cloud deployments across Vercel, Render, and MongoDB Atlas",
        ],
        technologies: [
          "React",
          "Node.js",
          "Express.js",
          "MongoDB",
          "Tailwind CSS",
          "Vercel",
        ],
        displayOrder: 1,
        status: "published",
      },
      {
        companyName: "Personal Projects",
        position: "Full Stack Developer",
        employmentType: "Self-Learning",
        location: "Remote",
        companyLogo: "",
        startDate: "2024",
        endDate: "Present",
        currentlyWorking: true,
        description:
          "<p>Developing full-stack web applications using React, Node.js, Express.js, MongoDB, and Tailwind CSS. Built projects including a Hospital Management System and a modern personal portfolio while strengthening skills in clean UI design, responsive development, and backend integration.</p>",
        responsibilities: [
          "Architected responsive React & Tailwind CSS user interfaces",
          "Built REST APIs with Node.js, Express.js, and MongoDB",
        ],
        technologies: [
          "React",
          "JavaScript",
          "Node.js",
          "Express.js",
          "MongoDB",
          "Tailwind CSS",
          "Git",
          "GitHub",
        ],
        displayOrder: 2,
        status: "published",
      },
      {
        companyName: "Campus Developer Community",
        position: "Peer Technical Mentor & Project Collaborator",
        employmentType: "Part-time",
        location: "Nellore, Andhra Pradesh",
        companyLogo: "",
        startDate: "Jan 2024",
        endDate: "Oct 2024",
        currentlyWorking: false,
        description:
          "<p>Mentored fellow Computer Science students on Git workflows, React component architecture, REST API integration, and debugging fundamentals during hackathons and project sprints.</p>",
        responsibilities: [
          "Reviewed pull requests and guided debugging for student web projects",
          "Conducted hands-on sessions covering React hooks, APIs, and responsive CSS",
        ],
        technologies: ["React", "JavaScript", "Git", "GitHub", "REST APIs"],
        displayOrder: 3,
        status: "published",
      },
      {
        companyName: "Self Learning",
        position: "DSA & Competitive Programming",
        employmentType: "Self-Learning",
        location: "Online",
        companyLogo: "",
        startDate: "2023",
        endDate: "Present",
        currentlyWorking: true,
        description:
          "<p>Continuously improving problem-solving skills through Data Structures &amp; Algorithms. Practicing coding challenges, learning algorithmic techniques, and strengthening programming fundamentals while preparing for software engineering interviews and placements.</p>",
        responsibilities: [
          "Solved algorithmic & data structure challenges regularly",
          "Strengthened core foundations in Java and C++",
        ],
        technologies: ["Java", "C++", "Data Structures", "Algorithms", "Problem Solving"],
        displayOrder: 4,
        status: "published",
      },
    ]);
  }

  // 7. Seed Education (derived from existing About.jsx bio)
  if (educationCount === 0 || force) {
    if (force) await Education.deleteMany({});
    await Education.insertMany([
      {
        institutionName: "Engineering University / College",
        degree: "B.Tech",
        branch: "Computer Science & Engineering",
        startYear: "2024",
        endYear: "Present (3rd Year)",
        grade: "",
        description:
          "<p>Pursuing Bachelor of Technology in Computer Science &amp; Engineering with focus on Full Stack Web Development, Data Structures &amp; Algorithms, and software engineering.</p>",
        displayOrder: 0,
        status: "published",
      },
      {
        institutionName: "Polytechnic Institute",
        degree: "Diploma in Engineering",
        branch: "Computer Science / Engineering",
        startYear: "2021",
        endYear: "2024",
        grade: "",
        description:
          "<p>Completed Diploma in Engineering, building foundational knowledge in programming, systems, and software fundamentals.</p>",
        displayOrder: 1,
        status: "published",
      },
    ]);
  }

  // 8. Seed Testimonials
  if (testimonialCount === 0 || force) {
    if (force) await Testimonial.deleteMany({});
    await Testimonial.insertMany([
      {
        personName: "Venkata Eswar Kumar Gadiparthi",
        designation: "FULL-STACK DEVELOPER & PROBLEM-SOLVING SPECIALIST",
        company: "",
        profileImage: "/friends/eswar.jpeg",
        review:
          "Praveen is a dedicated developer who is always eager to learn new technologies. His problem-solving skills and commitment to delivering quality work make him an excellent teammate.",
        rating: 5,
        isVisible: true,
        displayOrder: 0,
        status: "published",
      },
      {
        personName: "Balaji Sudarshan Reddy",
        designation: "FULL-STACK DEVELOPER & GRAPHICS DESIGNER",
        company: "",
        profileImage: "/friends/balaji.jpeg",
        review:
          "Working with Praveen on academic and development projects has been a great experience. He consistently writes clean code and approaches every challenge with determination.",
        rating: 5,
        isVisible: true,
        displayOrder: 1,
        status: "published",
      },
      {
        personName: "Manoj Kumar Boggavarapu",
        designation: "JAVA FULL-STACK DEVELOPER",
        company: "",
        profileImage: "/friends/manoj.jpeg",
        review:
          "Praveen is passionate about Full Stack Development and always helps the team find effective solutions. His dedication and willingness to learn stand out.",
        rating: 5,
        isVisible: true,
        displayOrder: 2,
        status: "published",
      },
      {
        personName: "Srinivas Rao M.",
        designation: "SENIOR SYSTEMS & INFRASTRUCTURE LEAD",
        company: "TVS Sundram Fasteners Limited",
        profileImage: "",
        review:
          "During his internship in System Operations, Praveen demonstrated sharp troubleshooting instincts, dependable ownership of infrastructure tickets, and a calm, methodical mindset under pressure.",
        rating: 5,
        isVisible: true,
        displayOrder: 3,
        status: "published",
      },
      {
        personName: "Ananya Reddy",
        designation: "SOFTWARE ENGINEER & UI COLLABORATOR",
        company: "Campus Tech Collective",
        profileImage: "",
        review:
          "Praveen bridges backend logic and clean frontend interfaces effortlessly. Whenever our team hit blockers around API performance or state management, he stepped up with practical, well-structured fixes.",
        rating: 5,
        isVisible: true,
        displayOrder: 4,
        status: "published",
      },
    ]);
  }

  // 9. Seed SocialLinks (from existing Hero.jsx & Footer.jsx)
  if (socialLinkCount === 0 || force) {
    if (force) await SocialLink.deleteMany({});
    await SocialLink.insertMany([
      {
        platform: "GitHub",
        label: "GitHub",
        url: "https://github.com/nasinapraveenkumar",
        icon: "Github",
        showInHero: true,
        showInFooter: true,
        showInContact: true,
        isVisible: true,
        displayOrder: 0,
      },
      {
        platform: "LinkedIn",
        label: "LinkedIn",
        url: "https://www.linkedin.com/in/praveen-kumar-nasina-5846812b6/",
        icon: "Linkedin",
        showInHero: true,
        showInFooter: true,
        showInContact: true,
        isVisible: true,
        displayOrder: 1,
      },
      {
        platform: "X",
        label: "Twitter / X",
        url: "https://x.com/praveen_nasina",
        icon: "Twitter",
        showInHero: true,
        showInFooter: true,
        showInContact: true,
        isVisible: true,
        displayOrder: 2,
      },
      {
        platform: "Instagram",
        label: "Instagram",
        url: "https://www.instagram.com/mbgpraveen264/",
        icon: "Instagram",
        showInHero: false,
        showInFooter: true,
        showInContact: true,
        isVisible: true,
        displayOrder: 3,
      },
    ]);
  }

  // 10. Seed default Services
  if (serviceCount === 0 || force) {
    if (force) await Service.deleteMany({});
    await Service.insertMany([
      {
        title: "Full Stack Web Development",
        description:
          "<p>End-to-end web application development using React, Node.js, Express, and MongoDB with clean architecture and responsive UI.</p>",
        icon: "Code2",
        features: ["Responsive React UI", "RESTful API Design", "Database Modeling"],
        displayOrder: 0,
        status: "published",
      },
      {
        title: "Frontend Engineering & UI",
        description:
          "<p>Modern, animated, accessible interfaces crafted with Tailwind CSS, component-driven patterns, and attention to detail.</p>",
        icon: "Layout",
        features: ["Tailwind CSS Systems", "Smooth Animations", "Cross-Device Support"],
        displayOrder: 1,
        status: "published",
      },
      {
        title: "Performance & Deployment Optimization",
        description:
          "<p>Auditing bundle sizes, image pipelines, API response caching, and cloud deployments on Vercel and Render for fast Core Web Vitals.</p>",
        icon: "Zap",
        features: ["Code Splitting & WebP", "API Response Caching", "CI/CD Cloud Setup"],
        displayOrder: 2,
        status: "published",
      },
    ]);
  }

  // 11. Seed Certifications
  if (certificationCount === 0 || force) {
    if (force) await Certification.deleteMany({});
    await Certification.insertMany([
      {
        name: "Full Stack Web Development (MERN)",
        issuingOrganization: "Meta / Coursera Specialization",
        issueDate: "2024",
        credentialId: "FSWD-MERN-2024",
        displayOrder: 0,
        status: "published",
      },
      {
        name: "Data Structures & Algorithms in Java",
        issuingOrganization: "NPTEL / Engineering Coursework",
        issueDate: "2024",
        credentialId: "DSA-JAVA-2024",
        displayOrder: 1,
        status: "published",
      },
      {
        name: "System Operations & IT Infrastructure Training",
        issuingOrganization: "TVS Sundram Fasteners Limited",
        issueDate: "May 2025",
        credentialId: "TVS-SYSOPS-2025",
        displayOrder: 2,
        status: "published",
      },
    ]);
  }

  // 12. Seed Achievements
  if (achievementCount === 0 || force) {
    if (force) await Achievement.deleteMany({});
    await Achievement.insertMany([
      {
        title: "6-Month Industrial System Operations Internship",
        eventName: "Industrial Engineering Internship",
        organization: "TVS Sundram Fasteners Limited, SriCity",
        date: "May 2025",
        description:
          "<p>Successfully completed a 6-month hands-on internship managing enterprise IT infrastructure, endpoint troubleshooting, and system uptime operations.</p>",
        displayOrder: 0,
        status: "published",
      },
      {
        title: "300+ Algorithmic Challenges Solved",
        eventName: "DSA & Problem Solving Milestone",
        organization: "Competitive Coding & Practice Platforms",
        date: "2024 — Present",
        description:
          "<p>Solved 300+ structured Data Structures & Algorithms problems spanning arrays, trees, graphs, recursion, and dynamic programming in Java and C++.</p>",
        displayOrder: 1,
        status: "published",
      },
    ]);
  }

  if (force) {
    invalidatePortfolioCache();
  }
  await Promise.all([Certification.init(), Achievement.init()]);
};
