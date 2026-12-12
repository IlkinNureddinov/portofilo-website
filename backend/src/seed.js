import bcrypt from "bcryptjs";
import { db } from "./db.js";

export async function seedDatabase() {
  const admin = await db.get("SELECT id FROM admins LIMIT 1");
  if (!admin) {
    const username = process.env.ADMIN_USERNAME || "admin";
    const password = process.env.ADMIN_PASSWORD || "ChangeMe123!";
    const hash = await bcrypt.hash(password, 12);
    await db.run("INSERT INTO admins (username, password_hash) VALUES (?, ?)", username, hash);
    console.log(`Seeded admin account: ${username}`);
  }

  const profile = await db.get("SELECT id FROM profile WHERE id = 1");
  if (!profile) {
    await db.run(
      `INSERT INTO profile
       (id, name, title, location, email, phone, linkedin, github, website, summary, about, availability)
       VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      "Ilkin Nuraddinov",
      "Systems Administrator | Junior DevOps Engineer",
      "Baku, Azerbaijan",
      "nureddinov36@gmail.com",
      "+994 50 493 17 34",
      "https://linkedin.com/in/ilkin-nuraddinov-2bb3b0243",
      "https://github.com/IlkinNureddinov",
      "https://nuraddinov.cloud",
      "RHCSA-certified IT Systems Specialist with hands-on experience in Linux and Windows Server administration, enterprise infrastructure and network operations. Experienced with HPE ProLiant servers, VMware, Active Directory, Docker, Ansible, CI/CD and AWS labs.",
      "I work across systems administration and infrastructure support, with a strong focus on Linux, server operations, automation and reliable infrastructure. I enjoy troubleshooting real-world technical problems and continuously expanding my DevOps skill set.",
      "Open to Systems Administrator, Linux Administrator and Junior DevOps opportunities"
    );
  }

  const count = await db.get("SELECT COUNT(*) AS count FROM experience");
  if (count.count === 0) {
    const rows = [
      ["IT Systems Support Specialist", "AzerGold CJSC", "2025 – Present", "Baku, Azerbaijan",
        ["Administer Active Directory and Group Policy for centralized access control.", "Troubleshoot DNS, DHCP and VLAN issues.", "Apply OS security baselines and configure VPN connectivity.", "Handle user support tickets through ManageEngine and support Microsoft 365 / Outlook.", "Monitor hybrid Windows and Linux systems."]],
      ["IT Coordinator / Server Specialist", "ISTERLAB Global", "2023 – Present", "Baku / International",
        ["Deploy hardware and operating systems on HPE ProLiant Gen10/11 servers for enterprise clients.", "Manage remote server infrastructure using HPE iLO and out-of-band management.", "Coordinate infrastructure setup and network migration projects in Kazakhstan and Uzbekistan.", "Perform firmware updates, hardware diagnostics and troubleshooting.", "Coordinate on-site engineer dispatches and technical sign-off."]]
    ];
    for (let i = 0; i < rows.length; i++) {
      const r = rows[i];
      await db.run("INSERT INTO experience (role, company, period, location, description, sort_order) VALUES (?, ?, ?, ?, ?, ?)",
        r[0], r[1], r[2], r[3], JSON.stringify(r[4]), i);
    }
  }

  const skillCount = await db.get("SELECT COUNT(*) AS count FROM skills");
  if (skillCount.count === 0) {
    const rows = [
      ["Linux & Systems", ["RHEL 8/9/10", "Ubuntu", "CentOS", "Windows Server 2019/2022", "systemd", "LVM", "Bash"]],
      ["Infrastructure", ["HPE ProLiant", "HPE iLO", "VMware ESXi", "vCenter", "KVM", "Active Directory", "GPO"]],
      ["DevOps & Automation", ["Docker", "Podman", "Ansible", "Terraform", "Git", "GitHub Actions", "GitLab CI/CD"]],
      ["Networking & Security", ["TCP/IP", "DNS", "DHCP", "VLAN", "VPN", "Fortinet", "OS hardening"]],
      ["Cloud & Monitoring", ["AWS EC2", "VPC", "S3", "IAM", "Zabbix", "Grafana", "PRTG"]]
    ];
    for (let i = 0; i < rows.length; i++) {
      await db.run("INSERT INTO skills (category, items, sort_order) VALUES (?, ?, ?)", rows[i][0], JSON.stringify(rows[i][1]), i);
    }
  }

  const certCount = await db.get("SELECT COUNT(*) AS count FROM certifications");
  if (certCount.count === 0) {
    await db.run("INSERT INTO certifications (name, issuer, date, details, sort_order) VALUES (?, ?, ?, ?, ?)",
      "Red Hat Certified System Administrator (RHCSA)", "Red Hat", "June 2025", "RHEL 10 · Valid until June 2029 · Credential ID: 260-074-968", 0);
    await db.run("INSERT INTO certifications (name, issuer, date, details, sort_order) VALUES (?, ?, ?, ?, ?)",
      "CCNA — Networking Fundamentals", "IKT Lab", "2024", "Networking fundamentals course", 1);
  }

  const eduCount = await db.get("SELECT COUNT(*) AS count FROM education");
  if (eduCount.count === 0) {
    await db.run("INSERT INTO education (degree, institution, period, location, details, sort_order) VALUES (?, ?, ?, ?, ?, ?)",
      "Master's Degree", "Azerbaijan State Technical University", "2024 – Present", "Baku, Azerbaijan", "Studies in progress", 0);
    await db.run("INSERT INTO education (degree, institution, period, location, details, sort_order) VALUES (?, ?, ?, ?, ?, ?)",
      "Bachelor's Degree — Shipbuilding & Ship Maintenance", "Azerbaijan State Marine Academy", "2018 – 2022", "Baku, Azerbaijan", "", 1);
  }

  const projectCount = await db.get("SELECT COUNT(*) AS count FROM projects");
  if (projectCount.count === 0) {
    await db.run(
      "INSERT INTO projects (title, description, tech, link, featured, sort_order) VALUES (?, ?, ?, ?, ?, ?)",
      "Personal Infrastructure & Portfolio",
      "Personal portfolio and infrastructure project deployed on AWS EC2. Uses Git-based version control and a CI/CD workflow to rebuild and redeploy a Docker container on push. Includes a session-authenticated admin area and SQLite-backed content management.",
      JSON.stringify(["AWS EC2", "Docker", "GitHub Actions", "Node.js", "React", "SQLite"]),
      "https://nuraddinov.cloud",
      1,
      0
    );
  }
}
