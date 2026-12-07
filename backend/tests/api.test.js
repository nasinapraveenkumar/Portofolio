import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import path from "node:path";
import fs from "node:fs";

process.env.NODE_ENV = "test";
process.env.USE_IN_MEMORY_DB = "true";
process.env.JWT_SECRET = "test_secret_key_1234567890_abcdef";
process.env.ADMIN_EMAIL = "admin@test.dev";
process.env.ADMIN_PASSWORD = "TestAdminPassword!1";
process.env.ADMIN_NAME = "Test Admin";

const { connectDatabase, disconnectDatabase } = await import("../src/config/database.js");
const { ensureSeeded } = await import("../src/scripts/seedData.js");
const { createApp } = await import("../src/server.js");

let app;
let agent;

before(async () => {
  await connectDatabase();
  await ensureSeeded();
  app = createApp();
  agent = request.agent(app);
});

after(async () => {
  await disconnectDatabase();
});

describe("Portfolio Backend Security, Auth, Public APIs, and Admin CRUD", () => {
  it("does not expose any public admin registration endpoint", async () => {
    const res = await request(app)
      .post("/api/auth/register")
      .send({ email: "hacker@evil.com", password: "Password123!" });
    assert.equal(res.status, 404);
  });

  it("rejects unauthorized access to all protected admin endpoints", async () => {
    const checks = await Promise.all([
      request(app).get("/api/admin/dashboard"),
      request(app).get("/api/admin/profile"),
      request(app).post("/api/admin/projects").send({ title: "X", description: "Y" }),
      request(app).get("/api/admin/messages"),
      request(app).put("/api/admin/settings").send({}),
    ]);
    for (const res of checks) {
      assert.equal(res.status, 401);
      assert.equal(res.body.success, false);
    }
  });

  it("rejects invalid login credentials and authenticates valid admin with HTTP-only cookie", async () => {
    const badRes = await request(app)
      .post("/api/auth/login")
      .send({ email: "admin@test.dev", password: "WrongPassword" });
    assert.equal(badRes.status, 401);

    const goodRes = await agent
      .post("/api/auth/login")
      .send({ email: "admin@test.dev", password: "TestAdminPassword!1" });
    assert.equal(goodRes.status, 200);
    assert.equal(goodRes.body.success, true);
    assert.equal(goodRes.body.data.admin.email, "admin@test.dev");
    assert.equal(goodRes.body.data.admin.passwordHash, undefined);

    const cookies = goodRes.headers["set-cookie"] || [];
    assert.ok(cookies.some((c) => c.includes("HttpOnly")));

    const meRes = await agent.get("/api/auth/me");
    assert.equal(meRes.status, 200);
    assert.equal(meRes.body.data.admin.email, "admin@test.dev");
  });

  it("returns seeded published portfolio for public visitors and includes drafts in admin preview", async () => {
    const publicRes = await request(app).get("/api/public/portfolio");
    assert.equal(publicRes.status, 200);
    assert.equal(publicRes.body.data.profile.hero.fullName, "Praveen Kumar");
    assert.equal(publicRes.body.data.projects.length, 3); // 3 published, 1 draft
    assert.equal(publicRes.body.data.skills.length, 18);
    assert.equal(publicRes.body.data.experience.length, 5);
    assert.equal(publicRes.body.data.testimonials.length, 5);
    assert.equal(publicRes.body.data.certifications.length, 3);
    assert.equal(publicRes.body.data.achievements.length, 2);

    // Unauthenticated preview=true must NOT expose drafts
    const unauthPreview = await request(app).get("/api/public/portfolio?preview=true");
    assert.equal(unauthPreview.body.data.projects.length, 3);

    // Authenticated admin preview=true DOES expose drafts
    const authPreview = await agent.get("/api/public/portfolio?preview=true");
    assert.equal(authPreview.body.previewMode, true);
    assert.equal(authPreview.body.data.projects.length, 4);
  });

  it("supports full CRUD, status toggle, and reordering across portfolio resources", async () => {
    // Projects CRUD
    const createProj = await agent.post("/api/admin/projects").send({
      title: "Cloud Analytics Dashboard",
      description: "<p>Real-time telemetry platform</p>",
      technologies: ["React", "Node.js", "MongoDB"],
      category: "Full Stack",
      status: "draft",
    });
    assert.equal(createProj.status, 201);
    const projId = createProj.body.data._id;

    const toggleProj = await agent
      .patch(`/api/admin/projects/${projId}/status`)
      .send({ status: "published" });
    assert.equal(toggleProj.status, 200);
    assert.equal(toggleProj.body.data.status, "published");

    const updateProj = await agent.put(`/api/admin/projects/${projId}`).send({
      title: "Cloud Analytics Pro",
      description: "<p>Updated telemetry platform</p>",
    });
    assert.equal(updateProj.status, 200);
    assert.equal(updateProj.body.data.title, "Cloud Analytics Pro");

    const listProj = await agent.get("/api/admin/projects");
    const ids = listProj.body.data.map((p) => p._id);
    const reorderRes = await agent
      .put("/api/admin/projects/reorder")
      .send({ orderedIds: [...ids].reverse() });
    assert.equal(reorderRes.status, 200);

    const delProj = await agent.delete(`/api/admin/projects/${projId}`);
    assert.equal(delProj.status, 200);

    // Skills, Certifications, Achievements, Services CRUD smoke check
    const skillRes = await agent.post("/api/admin/skills").send({
      name: "GraphQL",
      category: "Custom API Layer",
      proficiency: 85,
      experienceLevel: "Advanced",
    });
    assert.equal(skillRes.status, 201);
    assert.equal((await agent.delete(`/api/admin/skills/${skillRes.body.data._id}`)).status, 200);

    const certRes = await agent.post("/api/admin/certifications").send({
      name: "AWS Cloud Practitioner",
      issuingOrganization: "Amazon Web Services",
      credentialId: "AWS-12345",
    });
    assert.equal(certRes.status, 201);
    assert.equal((await agent.delete(`/api/admin/certifications/${certRes.body.data._id}`)).status, 200);

    const achRes = await agent.post("/api/admin/achievements").send({
      title: "Smart India Hackathon Finalist",
      eventName: "SIH 2025",
    });
    assert.equal(achRes.status, 201);
    assert.equal((await agent.delete(`/api/admin/achievements/${achRes.body.data._id}`)).status, 200);

    const srvRes = await agent.post("/api/admin/services").send({
      title: "API Architecture",
      features: ["REST", "Auth", "MongoDB"],
    });
    assert.equal(srvRes.status, 201);
    assert.equal((await agent.delete(`/api/admin/services/${srvRes.body.data._id}`)).status, 200);
  });

  it("updates profile, site settings, and section order", async () => {
    const profileRes = await agent.put("/api/admin/profile").send({
      hero: { badgeText: "Full Stack Engineer • Open to Opportunities" },
    });
    assert.equal(profileRes.status, 200);
    assert.equal(
      profileRes.body.data.hero.badgeText,
      "Full Stack Engineer • Open to Opportunities"
    );

    const settingsRes = await agent.put("/api/admin/settings").send({
      seo: { title: "Praveen Kumar | Updated Portfolio" },
      appearance: { primaryColor: "#20b2a6", theme: "dark" },
    });
    assert.equal(settingsRes.status, 200);
    assert.equal(settingsRes.body.data.seo.title, "Praveen Kumar | Updated Portfolio");
  });

  it("handles public contact submission and admin message management", async () => {
    const submitRes = await request(app).post("/api/public/contact").send({
      name: "Recruiter Jane",
      email: "jane@company.com",
      subject: "SDE Intern Opportunity",
      message: "Hi Praveen, we would love to schedule an interview!",
    });
    assert.equal(submitRes.status, 201);
    const msgId = submitRes.body.data.id;

    const listRes = await agent.get("/api/admin/messages?status=unread&search=Recruiter");
    assert.equal(listRes.status, 200);
    assert.equal(listRes.body.data.length, 1);

    const readRes = await agent
      .patch(`/api/admin/messages/${msgId}/status`)
      .send({ status: "read" });
    assert.equal(readRes.status, 200);
    assert.equal(readRes.body.data.status, "read");

    const delRes = await agent.delete(`/api/admin/messages/${msgId}`);
    assert.equal(delRes.status, 200);
  });

  it("uploads and downloads resume PDF and cleans up on delete", async () => {
    const dummyPdfPath = path.resolve("tests/sample-resume.pdf");
    fs.writeFileSync(dummyPdfPath, "%PDF-1.4\n%Test PDF content\n%%EOF");

    try {
      const uploadRes = await agent
        .post("/api/admin/uploads/resume")
        .attach("file", dummyPdfPath);
      assert.equal(uploadRes.status, 201);
      assert.ok(uploadRes.body.data.fileUrl.startsWith("/uploads/documents/"));

      const staticPdfRes = await request(app).get(uploadRes.body.data.fileUrl);
      assert.equal(staticPdfRes.status, 200);
      assert.equal(staticPdfRes.headers["x-frame-options"], undefined);
      assert.ok(staticPdfRes.headers["content-security-policy"]?.includes("frame-ancestors"));

      const downloadRes = await request(app).get("/api/public/resume/download");
      assert.equal(downloadRes.status, 200);

      // Simulate ephemeral disk wipe (Render restart) and verify MongoDB fallback
      const { UPLOADS_ROOT } = await import("../src/utils/fileHelper.js");
      const diskPath = path.resolve(
        UPLOADS_ROOT,
        uploadRes.body.data.fileUrl.replace(/^\/uploads\//, "")
      );
      if (fs.existsSync(diskPath)) fs.unlinkSync(diskPath);

      const fallbackDownloadRes = await request(app).get("/api/public/resume/download");
      assert.equal(fallbackDownloadRes.status, 200);
      assert.ok(fallbackDownloadRes.headers["content-disposition"]?.includes("attachment"));

      const fallbackPreviewRes = await request(app).get(uploadRes.body.data.fileUrl);
      assert.equal(fallbackPreviewRes.status, 200);

      const delResumeRes = await agent.delete("/api/admin/uploads/resume");
    assert.equal(delResumeRes.status, 200);
    } finally {
      if (fs.existsSync(dummyPdfPath)) fs.unlinkSync(dummyPdfPath);
    }
  });

  it("parses resume text/file and applies admin-reviewed edits to portfolio", async () => {
    const sampleResume = `
Praveen Kumar Nasina
Full Stack Developer
Nellore, India | praveen.dev@example.com | +91 9014085323
https://github.com/nasinapraveenkumar | https://linkedin.com/in/praveen

SUMMARY
Passionate software developer specializing in React, Node.js, and MongoDB.

SKILLS
Frontend: React, Tailwind CSS, TypeScript
Backend: Node.js, Express.js, MongoDB

EXPERIENCE
Software Intern | Acme Tech | Jan 2025 - May 2025
- Built REST APIs with Express.js and MongoDB

PROJECTS
Smart Resume Parser | React, Node.js, MongoDB | https://github.com/nasinapraveenkumar/parser
- Automated resume extraction workflow with review editor.

EDUCATION
B.Tech in Computer Science | 2024 - 2027 | CGPA: 8.9
NBKR Institute of Science and Technology

CERTIFICATIONS
AWS Certified Cloud Practitioner | Amazon Web Services | 2025
`;

    const parseRes = await agent
      .post("/api/admin/resume-import/parse")
      .send({ rawText: sampleResume });

    assert.equal(parseRes.status, 200);
    assert.equal(parseRes.body.data.profile.fullName, "Praveen Kumar Nasina");
    assert.equal(parseRes.body.data.profile.email, "praveen.dev@example.com");
    assert.ok(parseRes.body.data.skills.length >= 5);
    assert.ok(parseRes.body.data.projects.length >= 1);
    assert.ok(parseRes.body.data.experience.length >= 1);
    assert.ok(parseRes.body.data.education.length >= 1);
    assert.ok(parseRes.body.data.certifications.length >= 1);

    // Simulate admin reviewing & editing a detected project title before applying
    const editedProjects = parseRes.body.data.projects.map((p) => ({
      ...p,
      title: `${p.title} (Reviewed)`,
    }));

    const applyRes = await agent.post("/api/admin/resume-import/apply").send({
      applySections: {
        profile: true,
        "social-links": false,
        skills: true,
        projects: true,
        experience: false,
        education: false,
        certifications: true,
        achievements: false,
      },
      importModes: {
        skills: "merge",
        projects: "merge",
        certifications: "merge",
      },
      profile: {
        ...parseRes.body.data.profile,
        fullName: "Praveen Kumar",
      },
      skills: parseRes.body.data.skills,
      projects: editedProjects,
      certifications: parseRes.body.data.certifications,
    });

    assert.equal(applyRes.status, 200);
    assert.equal(applyRes.body.data.profileUpdated, true);
    assert.ok(applyRes.body.data.projects >= 1);
    assert.ok(applyRes.body.data.certifications >= 1);

    const publicAfter = await request(app).get("/api/public/portfolio");
    assert.ok(
      publicAfter.body.data.projects.some((p) =>
        p.title.includes("(Reviewed)")
      )
    );
  });

  it("returns dashboard statistics and clears session on logout", async () => {
    const dashRes = await agent.get("/api/admin/dashboard");
    assert.equal(dashRes.status, 200);
    assert.ok(dashRes.body.data.counts.totalSkills >= 18);
    assert.ok(dashRes.body.data.profileCompletion.percentage > 0);
    assert.ok(Array.isArray(dashRes.body.data.recentActivities));

    const logoutRes = await agent.post("/api/auth/logout");
    assert.equal(logoutRes.status, 200);

    const afterLogout = await agent.get("/api/auth/me");
    assert.equal(afterLogout.status, 401);
  });
});
