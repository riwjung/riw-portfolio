const SKILL_ICON_PATHS: Record<string, string> = {
  "C#": "/icons/skills/csharp.svg",
  "VB.NET": "/icons/skills/vbnet.svg",
  JavaScript: "/icons/skills/javascript.svg",
  TypeScript: "/icons/skills/typescript.svg",
  SQL: "/icons/skills/sql.svg",
  "React / Next.js": "/icons/skills/react-nextjs.svg",
  "Vue.js": "/icons/skills/vuejs.svg",
  "Node.js / Express": "/icons/skills/nodejs.svg",
  PHP: "/icons/skills/php.svg",
  "Tailwind CSS": "/icons/skills/tailwindcss.svg",
  "Visual FoxPro": "/icons/skills/foxpro.svg",
  "Python (basic)": "/icons/skills/python.svg",
  "SQL Server": "/icons/skills/sql-server.svg",
  PostgreSQL: "/icons/skills/postgresql.svg",
  MySQL: "/icons/skills/mysql.svg",
  Firebase: "/icons/skills/firebase.svg",
  "REST APIs": "/icons/skills/rest-api.svg",
  "Web Serial API": "/icons/skills/web-serial.svg",
  "Open WebUI": "/icons/skills/open-webui.svg",
  "Telegram Bot": "/icons/skills/telegram.svg",
  UiPath: "/icons/skills/uipath.svg",
  "Valor BI": "/icons/skills/valor-bi.svg",
  "Excel automation": "/icons/skills/excel.svg",
  "Switches and access points": "/icons/skills/network-switch.svg",
  "NAS / QNAP": "/icons/skills/qnap-nas.svg",
  "TP-Link routers": "/icons/skills/tplink.svg",
  Firewalls: "/icons/skills/firewall.svg",
  Figma: "/icons/skills/figma.svg",
  Canva: "/icons/skills/canva.svg",
};

export function findSkillIconPath(name: string): string | undefined {
  return Object.hasOwn(SKILL_ICON_PATHS, name) ? SKILL_ICON_PATHS[name] : undefined;
}

export function getSkillIconPath(name: string): string {
  const path = findSkillIconPath(name);
  if (!path) {
    throw new Error(`Missing skill icon mapping for "${name}"`);
  }
  return path;
}
