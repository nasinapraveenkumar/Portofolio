import pdfParse from "pdf-parse/lib/pdf-parse.js";

const SECTION_PATTERNS = [
  { key: "summary", regex: /^(?:professional\s+summary|career\s+objective|objective|summary|profile|about\s+me)$/i },
  { key: "skills", regex: /^(?:technical\s+skills|core\s+competencies|skills|technologies|tech\s+stack|tools\s*(?:&|and)\s*technologies)$/i },
  { key: "experience", regex: /^(?:work\s+experience|professional\s+experience|experience|internships?|employment\s+history|career\s+history)$/i },
  { key: "projects", regex: /^(?:key\s+projects|personal\s+projects|academic\s+projects|notable\s+projects|projects)$/i },
  { key: "education", regex: /^(?:education|academic\s+background|academics|qualifications)$/i },
  { key: "certifications", regex: /^(?:certifications?|certificates|licenses?\s*(?:&|and)\s*certifications?|courses)$/i },
  { key: "achievements", regex: /^(?:achievements?|awards?|honors?|activities|extracurricular(?:\s+activities)?|hackathons?|competitions?)$/i },
];

const KNOWN_SKILLS_CATEGORIES = {
  React: "Frontend",
  "Next.js": "Frontend",
  Vue: "Frontend",
  Angular: "Frontend",
  TypeScript: "Frontend",
  JavaScript: "Frontend",
  HTML: "Frontend",
  HTML5: "Frontend",
  CSS: "Frontend",
  CSS3: "Frontend",
  "Tailwind CSS": "Frontend",
  Tailwind: "Frontend",
  Redux: "Frontend",
  Bootstrap: "Frontend",
  "Node.js": "Backend",
  Express: "Backend",
  "Express.js": "Backend",
  FastAPI: "Backend",
  Django: "Backend",
  Flask: "Backend",
  Spring: "Backend",
  "Spring Boot": "Backend",
  GraphQL: "Backend",
  REST: "Backend",
  "REST API": "Backend",
  Prisma: "Backend",
  MongoDB: "Database",
  PostgreSQL: "Database",
  MySQL: "Database",
  Redis: "Database",
  SQLite: "Database",
  Firebase: "Database",
  Supabase: "Database",
  Java: "Languages",
  Python: "Languages",
  "C++": "Languages",
  C: "Languages",
  Go: "Languages",
  Rust: "Languages",
  SQL: "Languages",
  Docker: "DevOps & Cloud",
  Kubernetes: "DevOps & Cloud",
  AWS: "DevOps & Cloud",
  GCP: "DevOps & Cloud",
  Azure: "DevOps & Cloud",
  Vercel: "DevOps & Cloud",
  Netlify: "DevOps & Cloud",
  "GitHub Actions": "DevOps & Cloud",
  Linux: "DevOps & Cloud",
  Git: "Testing & Tools",
  GitHub: "Testing & Tools",
  Jest: "Testing & Tools",
  Cypress: "Testing & Tools",
  Postman: "Testing & Tools",
  Figma: "Design & Tools",
  "Data Structures": "Core CS",
  Algorithms: "Core CS",
  DSA: "Core CS",
  OOP: "Core CS",
  DBMS: "Core CS",
  OS: "Core CS",
};

const DATE_RANGE_REGEX =
  /((?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\.?\s+\d{4}|\d{4})\s*(?:-|–|—|to)\s*((?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\.?\s+\d{4}|\d{4}|Present|Current|Ongoing)/i;

const YEAR_RANGE_REGEX = /(\d{4})\s*(?:-|–|—|to)\s*(\d{4}|Present|Current|Ongoing)/i;

const URL_REGEX = /https?:\/\/[^\s),;>]+/gi;

const cleanLine = (line) =>
  line
    .replace(/\u00a0/g, " ")
    .replace(/[\t]+/g, " ")
    .replace(/\s{2,}/g, " ")
    .trim();

const stripBullet = (line) =>
  line.replace(/^[•●▪▫◦‣⁃\-*]+\s*/, "").trim();

const inferSkillCategory = (skillName, explicitCategory = "") => {
  if (explicitCategory) return explicitCategory;
  const exact = Object.keys(KNOWN_SKILLS_CATEGORIES).find(
    (k) => k.toLowerCase() === skillName.toLowerCase()
  );
  return exact ? KNOWN_SKILLS_CATEGORIES[exact] : "General";
};

const extractTechKeywords = (text) => {
  const found = [];
  for (const tech of Object.keys(KNOWN_SKILLS_CATEGORIES)) {
    const escaped = tech.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(`(?:^|[^a-zA-Z0-9+#])${escaped}(?:$|[^a-zA-Z0-9+#])`, "i");
    if (regex.test(text)) {
      found.push(tech);
    }
  }
  return Array.from(new Set(found));
};

const detectSectionHeading = (line) => {
  const normalized = line.replace(/[:\-_]+$/, "").trim();
  if (!normalized || normalized.length > 48) return null;
  for (const sec of SECTION_PATTERNS) {
    if (sec.regex.test(normalized)) {
      return sec.key;
    }
  }
  return null;
};

const parseHeaderAndContacts = (headerLines) => {
  const joined = headerLines.join("\n");
  const emailMatch = joined.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  const phoneMatch = joined.match(
    /(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{3,5}\)?[\s.-]?)\d{3,5}[\s.-]?\d{4}/
  );

  const urls = Array.from(new Set(joined.match(URL_REGEX) || []));
  const socialLinks = [];
  const seenPlatforms = new Set();

  for (const rawUrl of urls) {
    const url = rawUrl.replace(/[.,]+$/, "");
    let platform = "Personal Website";
    let icon = "Globe";
    if (/github\.com/i.test(url)) {
      platform = "GitHub";
      icon = "Github";
    } else if (/linkedin\.com/i.test(url)) {
      platform = "LinkedIn";
      icon = "Linkedin";
    } else if (/(?:twitter\.com|x\.com)/i.test(url)) {
      platform = "X";
      icon = "Twitter";
    } else if (/instagram\.com/i.test(url)) {
      platform = "Instagram";
      icon = "Instagram";
    } else if (/youtube\.com/i.test(url)) {
      platform = "YouTube";
      icon = "Youtube";
    }
    if (!seenPlatforms.has(platform)) {
      seenPlatforms.add(platform);
      socialLinks.push({
        platform,
        label: platform,
        url,
        icon,
        showInHero: true,
        showInFooter: true,
        showInContact: true,
        isVisible: true,
      });
    }
  }

  let fullName = "";
  let professionalTitle = "";
  let location = "";

  for (const line of headerLines) {
    const hasContactToken =
      /@|https?:\/\/|github\.com|linkedin\.com|\d{5,}/i.test(line);
    if (!fullName && !hasContactToken && line.length >= 3 && line.length <= 50) {
      const words = line.split(/\s+/);
      if (words.length >= 1 && words.length <= 5) {
        fullName = line;
        continue;
      }
    }

    if (
      !professionalTitle &&
      !hasContactToken &&
      /(?:developer|engineer|student|designer|architect|intern|programmer|analyst|lead|manager)/i.test(
        line
      )
    ) {
      professionalTitle = line;
      continue;
    }

    if (
      !location &&
      !/https?:\/\/|@/i.test(line) &&
      /(?:,\s*[A-Za-z]{2,}|India|USA|UK|Remote|Andhra Pradesh|Hyderabad|Bangalore|Bengaluru|Chennai|Delhi|Mumbai|Pune|Nellore)/i.test(
        line
      )
    ) {
      const cleanedLoc = line
        .replace(phoneMatch?.[0] || "", "")
        .replace(emailMatch?.[0] || "", "")
        .replace(/[|•]/g, " ")
        .trim();
      if (cleanedLoc && cleanedLoc.length <= 60) {
        location = cleanedLoc;
      }
    }
  }

  return {
    fullName,
    professionalTitle,
    email: emailMatch ? emailMatch[0].toLowerCase() : "",
    phone: phoneMatch ? phoneMatch[0].trim() : "",
    location,
    socialLinks,
  };
};

const parseSkillsSection = (lines, fullText) => {
  const skillsMap = new Map();

  const addSkill = (rawName, category = "") => {
    const name = rawName
      .replace(/^[•●▪\-*]+\s*/, "")
      .replace(/\(.*?\)/g, "")
      .trim();
    if (!name || name.length > 40 || name.length < 2) return;
    if (/^(and|or|with|including|etc\.?)$/i.test(name)) return;
    const key = name.toLowerCase();
    if (!skillsMap.has(key)) {
      skillsMap.set(key, {
        name,
        category: inferSkillCategory(name, category),
        icon: "Code2",
        proficiency: 80,
        experienceLevel: "Intermediate",
        isVisible: true,
        showInMarquee: true,
        status: "published",
      });
    }
  };

  for (const line of lines) {
    const cleaned = stripBullet(line);
    if (!cleaned) continue;

    const colonIdx = cleaned.indexOf(":");
    if (colonIdx > 0 && colonIdx < 32) {
      const cat = cleaned.slice(0, colonIdx).trim();
      const rest = cleaned.slice(colonIdx + 1);
      rest.split(/[,|•/]+/).forEach((item) => addSkill(item, cat));
    } else {
      cleaned.split(/[,|•]+/).forEach((item) => addSkill(item));
    }
  }

  // Fallback/augmentation: if few skills found in section, scan full resume for known technologies
  if (skillsMap.size < 3) {
    extractTechKeywords(fullText).forEach((tech) => addSkill(tech));
  }

  return Array.from(skillsMap.values());
};

const parseExperienceSection = (lines) => {
  if (lines.length === 0) return [];
  const entries = [];
  let current = null;

  const pushCurrent = () => {
    if (!current) return;
    const bodyText = current.rawLines.join(" ");
    current.technologies = extractTechKeywords(bodyText);
    if (!current.description && current.responsibilities.length > 0) {
      current.description = `<p>${current.responsibilities.join(" ")}</p>`;
    } else if (current.description) {
      current.description = `<p>${current.description}</p>`;
    }
    delete current.rawLines;
    if (current.position || current.companyName) {
      entries.push(current);
    }
  };

  for (const rawLine of lines) {
    const isBullet = /^[•●▪▫◦‣⁃\-*]\s+/.test(rawLine);
    const cleaned = stripBullet(rawLine);
    if (!cleaned) continue;

    const dateMatch = cleaned.match(DATE_RANGE_REGEX);
    if (!isBullet && (dateMatch || (cleaned.includes("|") && cleaned.length < 100))) {
      pushCurrent();
      const startDate = dateMatch ? dateMatch[1].trim() : "";
      const endDate = dateMatch ? dateMatch[2].trim() : "";
      const currentlyWorking = /present|current|ongoing/i.test(endDate);

      const withoutDate = dateMatch
        ? cleaned.replace(dateMatch[0], "").replace(/[|•\-–—,\s]+$/, "").trim()
        : cleaned;

      let position = withoutDate;
      let companyName = "";
      let location = "";

      if (withoutDate.includes("|")) {
        const parts = withoutDate.split("|").map((p) => p.trim()).filter(Boolean);
        position = parts[0] || "";
        companyName = parts[1] || "";
        location = parts[2] || "";
      } else if (/\s+at\s+|\s+@\s+|\s+-\s+|\s+—\s+/i.test(withoutDate)) {
        const parts = withoutDate.split(/\s+at\s+|\s+@\s+|\s+-\s+|\s+—\s+/i);
        position = parts[0]?.trim() || "";
        companyName = parts[1]?.trim() || "";
      }

      current = {
        position: position || "Software Role",
        companyName: companyName || "Company",
        employmentType: /intern/i.test(position) ? "Internship" : "Full-time",
        location,
        startDate: startDate || "2024",
        endDate: currentlyWorking ? "Present" : endDate,
        currentlyWorking,
        description: "",
        responsibilities: [],
        technologies: [],
        status: "published",
        rawLines: [cleaned],
      };
      continue;
    }

    if (!current) {
      current = {
        position: cleaned,
        companyName: "",
        employmentType: /intern/i.test(cleaned) ? "Internship" : "Full-time",
        location: "",
        startDate: "",
        endDate: "",
        currentlyWorking: false,
        description: "",
        responsibilities: [],
        technologies: [],
        status: "published",
        rawLines: [cleaned],
      };
      continue;
    }

    current.rawLines.push(cleaned);
    if (!current.companyName && !isBullet && cleaned.length < 70) {
      const dm = cleaned.match(DATE_RANGE_REGEX);
      if (dm) {
        current.startDate = dm[1].trim();
        current.endDate = dm[2].trim();
        current.currentlyWorking = /present|current|ongoing/i.test(current.endDate);
        current.companyName = cleaned.replace(dm[0], "").replace(/[|•\-–—,\s]+$/, "").trim();
      } else {
        current.companyName = cleaned;
      }
    } else if (isBullet) {
      current.responsibilities.push(cleaned);
    } else {
      current.description = current.description
        ? `${current.description} ${cleaned}`
        : cleaned;
    }
  }

  pushCurrent();
  return entries;
};

const parseProjectsSection = (lines) => {
  if (lines.length === 0) return [];
  const projects = [];
  let current = null;

  const pushCurrent = () => {
    if (!current) return;
    const allText = [current.title, current.description, ...current.bullets].join(" ");
    const detectedTech = extractTechKeywords(allText);
    current.technologies = Array.from(new Set([...current.technologies, ...detectedTech]));
    const fullDesc = [current.description, ...current.bullets].filter(Boolean).join(" ");
    current.description = fullDesc ? `<p>${fullDesc}</p>` : "<p>Project built using modern technologies.</p>";
    delete current.bullets;
    if (current.title) projects.push(current);
  };

  for (const rawLine of lines) {
    const isBullet = /^[•●▪▫◦‣⁃\-*]\s+/.test(rawLine);
    const cleaned = stripBullet(rawLine);
    if (!cleaned) continue;

    const urls = cleaned.match(URL_REGEX) || [];
    const githubUrl = urls.find((u) => /github\.com/i.test(u)) || "";
    const liveUrl = urls.find((u) => !/github\.com/i.test(u)) || "";

    const looksLikeTitle =
      !isBullet &&
      cleaned.length <= 100 &&
      (cleaned.includes("|") ||
        /\([^)]+\)/.test(cleaned) ||
        !current ||
        (current.bullets.length > 0 && !/[.!?]$/.test(cleaned)));

    if (looksLikeTitle) {
      pushCurrent();
      let title = cleaned.replace(URL_REGEX, "").trim();
      let techList = [];

      if (title.includes("|")) {
        const parts = title.split("|");
        title = parts[0].trim();
        techList = (parts[1] || "")
          .split(/[,/]+/)
          .map((t) => t.trim())
          .filter(Boolean);
      } else {
        const parenMatch = title.match(/\(([^)]+)\)\s*$/);
        if (parenMatch) {
          techList = parenMatch[1]
            .split(/[,/]+/)
            .map((t) => t.trim())
            .filter(Boolean);
          title = title.replace(parenMatch[0], "").trim();
        }
      }

      current = {
        title: title.replace(/[|\-:]+$/, "").trim(),
        description: "",
        bullets: [],
        technologies: techList,
        githubUrl,
        liveUrl,
        category: "Full Stack",
        featured: true,
        projectStatus: "Completed",
        status: "published",
      };
      continue;
    }

    if (current) {
      if (githubUrl && !current.githubUrl) current.githubUrl = githubUrl;
      if (liveUrl && !current.liveUrl) current.liveUrl = liveUrl;
      const textNoUrl = cleaned.replace(URL_REGEX, "").trim();
      if (textNoUrl) {
        if (isBullet) current.bullets.push(textNoUrl);
        else current.description = current.description ? `${current.description} ${textNoUrl}` : textNoUrl;
      }
    }
  }

  pushCurrent();
  return projects;
};

const parseEducationSection = (lines) => {
  if (lines.length === 0) return [];
  const entries = [];
  let current = null;

  const pushCurrent = () => {
    if (current && (current.institutionName || current.degree)) {
      entries.push(current);
    }
  };

  for (const rawLine of lines) {
    const cleaned = stripBullet(rawLine);
    if (!cleaned) continue;

    const yearMatch = cleaned.match(YEAR_RANGE_REGEX);
    const gradeMatch = cleaned.match(/(?:CGPA|GPA|Percentage|Score)?\s*:?\s*(\d+(?:\.\d+)?\s*(?:\/\s*\d+|%|CGPA|GPA))/i);
    const isDegreeLine = /(?:B\.?\s*Tech|B\.?\s*E|B\.?\s*Sc|M\.?\s*Tech|M\.?\s*Sc|MCA|BCA|Diploma|Bachelor|Master|High\s*School|Intermediate|Secondary|Class\s*(?:X|XII))/i.test(
      cleaned
    );

    if (isDegreeLine || (yearMatch && !current)) {
      pushCurrent();
      const startYear = yearMatch ? yearMatch[1] : "";
      const endYear = yearMatch ? yearMatch[2] : "";
      let mainText = yearMatch ? cleaned.replace(yearMatch[0], "").trim() : cleaned;
      if (gradeMatch) mainText = mainText.replace(gradeMatch[0], "").trim();
      mainText = mainText.replace(/[|•\-–—,\s]+$/, "").trim();

      let degree = mainText;
      let branch = "";
      let institutionName = "";

      if (mainText.includes("|")) {
        const parts = mainText.split("|").map((p) => p.trim());
        degree = parts[0] || "";
        institutionName = parts[1] || "";
      } else if (/\s+in\s+/i.test(mainText)) {
        const parts = mainText.split(/\s+in\s+/i);
        degree = parts[0].trim();
        branch = parts[1]?.trim() || "";
      }

      current = {
        institutionName: institutionName || "",
        degree: degree || "Degree",
        branch,
        startYear: startYear || "2021",
        endYear: endYear || "Present",
        grade: gradeMatch ? gradeMatch[1].trim() : "",
        description: "",
        status: "published",
      };
      continue;
    }

    if (!current) {
      current = {
        institutionName: cleaned,
        degree: "Degree",
        branch: "",
        startYear: yearMatch ? yearMatch[1] : "2021",
        endYear: yearMatch ? yearMatch[2] : "Present",
        grade: gradeMatch ? gradeMatch[1].trim() : "",
        description: "",
        status: "published",
      };
      continue;
    }

    if (yearMatch && !current.startYear) {
      current.startYear = yearMatch[1];
      current.endYear = yearMatch[2];
    }
    if (gradeMatch && !current.grade) {
      current.grade = gradeMatch[1].trim();
    }
    const strippedMeta = cleaned
      .replace(yearMatch?.[0] || "", "")
      .replace(gradeMatch?.[0] || "", "")
      .replace(/[|•\-–—,\s]+$/, "")
      .trim();

    if (!current.institutionName && strippedMeta) {
      current.institutionName = strippedMeta;
    } else if (strippedMeta) {
      current.description = current.description
        ? `${current.description} ${strippedMeta}`
        : strippedMeta;
    }
  }

  pushCurrent();
  return entries.map((e) => ({
    ...e,
    institutionName: e.institutionName || "Educational Institution",
    description: e.description ? `<p>${e.description}</p>` : "",
  }));
};

const parseCertificationsSection = (lines) => {
  const items = [];
  for (const rawLine of lines) {
    const cleaned = stripBullet(rawLine);
    if (!cleaned || cleaned.length < 3) continue;
    const urls = cleaned.match(URL_REGEX) || [];
    const text = cleaned.replace(URL_REGEX, "").trim();
    const parts = text.split(/\s*[|–—\-]\s*/);

    items.push({
      name: parts[0]?.trim() || text,
      issuingOrganization: parts[1]?.trim() || "Verified Issuer",
      issueDate: parts[2]?.trim() || "",
      credentialId: "",
      verificationUrl: urls[0] || "",
      status: "published",
    });
  }
  return items;
};

const parseAchievementsSection = (lines) => {
  const items = [];
  for (const rawLine of lines) {
    const cleaned = stripBullet(rawLine);
    if (!cleaned || cleaned.length < 4) continue;
    const urls = cleaned.match(URL_REGEX) || [];
    const text = cleaned.replace(URL_REGEX, "").trim();
    const parts = text.split(/\s*[|–—:]\s*/);
    items.push({
      title: parts[0]?.trim() || text,
      description: parts[1] ? `<p>${parts.slice(1).join(" - ")}</p>` : "",
      eventName: "",
      organization: "",
      date: "",
      externalUrl: urls[0] || "",
      status: "published",
    });
  }
  return items;
};

export const extractTextFromBuffer = async (buffer, mimeType = "", originalName = "") => {
  const lowerName = originalName.toLowerCase();
  if (mimeType === "application/pdf" || lowerName.endsWith(".pdf")) {
    const parsed = await pdfParse(buffer);
    return parsed.text || "";
  }
  return buffer.toString("utf8");
};

export const parseResumeText = (rawText) => {
  const lines = rawText
    .split(/\r?\n/)
    .map(cleanLine)
    .filter(Boolean);

  const buckets = {
    header: [],
    summary: [],
    skills: [],
    experience: [],
    projects: [],
    education: [],
    certifications: [],
    achievements: [],
  };

  let activeSection = "header";
  for (const line of lines) {
    const headingKey = detectSectionHeading(line);
    if (headingKey) {
      activeSection = headingKey;
      continue;
    }
    buckets[activeSection].push(line);
  }

  const headerData = parseHeaderAndContacts(buckets.header);
  const summaryText = buckets.summary.map(stripBullet).join(" ").trim();
  const skills = parseSkillsSection(buckets.skills, rawText);
  const experience = parseExperienceSection(buckets.experience);
  const projects = parseProjectsSection(buckets.projects);
  const education = parseEducationSection(buckets.education);
  const certifications = parseCertificationsSection(buckets.certifications);
  const achievements = parseAchievementsSection(buckets.achievements);

  return {
    rawTextPreview: rawText.slice(0, 4000),
    profile: {
      fullName: headerData.fullName,
      professionalTitle: headerData.professionalTitle,
      shortIntroduction: summaryText ? `<p>${summaryText}</p>` : "",
      careerObjective: summaryText,
      email: headerData.email,
      phone: headerData.phone,
      location: headerData.location,
    },
    socialLinks: headerData.socialLinks,
    skills,
    projects,
    experience,
    education,
    certifications,
    achievements,
  };
};
