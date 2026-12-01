---
model: haiku
effort: low
reason: Four data files and an inventory check.
---

# Add the approved content

Read [the overview](00_OVERVIEW.md) first. Run commands from the repository root.

## Harness

Use Vitest and the existing filesystem.

## Tests

### `tests/seed-content.test.ts`

```ts
import { readdirSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";

function readJson(path: string) {
  return JSON.parse(readFileSync(path, "utf8"));
}

it("ships the layout profile, one project and the two signed-off dictionaries", () => {
  expect(readJson("content/profile.json")).toEqual({
    name: "Sawettachat Suthum",
    nickname: "Riw",
    cv: "/cv/Sawettachat_Suthum_CV.pdf",
    contacts: {
      email: "sawettachatsuthum@gmail.com",
      linkedin: "https://www.linkedin.com/in/sawettachat-suthum-0685a8453/",
      github: "https://github.com/riwjung",
      line: "ddriwdd",
      phone: "088-267-6788",
    },
  });
  expect(readdirSync("content/projects").sort()).toEqual(["maemorkratai-tarot.json"]);
  const project = readJson("content/projects/maemorkratai-tarot.json");
  expect(project).not.toHaveProperty("period");
  expect(project.links).toHaveLength(1);
  expect(project.title).toEqual({ en: "MaeMorKratai Center", th: "แม่หมอกระต่าย" });
  const en = readJson("content/dictionaries/en.json");
  const th = readJson("content/dictionaries/th.json");
  const enKeys = Object.keys(en);
  const thKeys = Object.keys(th);
  const missingFromThai = enKeys.filter((key) => !thKeys.includes(key));
  const missingFromEnglish = thKeys.filter((key) => !enKeys.includes(key));
  expect(missingFromThai, "keys missing from Thai").toEqual([]);
  expect(missingFromEnglish, "keys missing from English").toEqual([]);
  expect(enKeys).toHaveLength(23);
  expect(th["nav.skip"]).toBe("ข้ามไปที่เนื้อหา");
});
```


## Red

Run `npm test -- tests/seed-content.test.ts`. Expect the missing profile read to fail.

## Implementation

### `content/profile.json`

```json
{
  "name": "Sawettachat Suthum",
  "nickname": "Riw",
  "cv": "/cv/Sawettachat_Suthum_CV.pdf",
  "contacts": {
    "email": "sawettachatsuthum@gmail.com",
    "linkedin": "https://www.linkedin.com/in/sawettachat-suthum-0685a8453/",
    "github": "https://github.com/riwjung",
    "line": "ddriwdd",
    "phone": "088-267-6788"
  }
}
```

### `content/projects/maemorkratai-tarot.json`

```json
{
  "slug": "maemorkratai-tarot",
  "title": {
    "en": "MaeMorKratai Center",
    "th": "แม่หมอกระต่าย"
  },
  "kind": "personal",
  "category": "web",
  "teams": [],
  "highlight": true,
  "order": 5,
  "summary": {
    "en": "A Thai tarot website for daily readings and past, present and future spreads.",
    "th": "เว็บไซต์ดูไพ่ทาโรต์ภาษาไทยสำหรับเปิดไพ่รายวันหรือดูอดีต ปัจจุบัน และอนาคต"
  },
  "problem": {
    "en": "Each reading needs to use the meanings supplied by the tarot reader.",
    "th": "คำทำนายแต่ละครั้งใช้ความหมายไพ่ที่นักอ่านไพ่เป็นผู้เขียน"
  },
  "solution": {
    "en": "A static Next.js client, an admin app and a Rust backend share a monorepo. OpenAPI defines the contracts between them.",
    "th": "เว็บ Next.js แบบ static แอปแอดมิน และระบบหลังบ้านภาษา Rust อยู่ใน monorepo เดียวกัน โดยใช้ OpenAPI กำหนดรูปแบบข้อมูลที่แต่ละส่วนรับส่งกัน"
  },
  "features": [
    {
      "en": "Draw a card for a daily reading.",
      "th": "เปิดไพ่เพื่ออ่านคำทำนายประจำวัน"
    },
    {
      "en": "Draw cards for the past, present and future, then use a fourth card to explore the future in more detail.",
      "th": "เปิดไพ่สำหรับอดีต ปัจจุบัน และอนาคต แล้วใช้ไพ่ใบที่สี่ขยายคำทำนายอนาคต"
    }
  ],
  "tech": ["Next.js 16", "Cloudflare Workers", "Rust", "axum", "Cloudflare D1", "OpenAPI"],
  "impact": {
    "costSavingThbPerYear": null,
    "label": {
      "en": "Personal project",
      "th": "โปรเจกต์ส่วนตัว"
    }
  },
  "links": [
    {
      "label": {
        "en": "Live site",
        "th": "เว็บไซต์จริง"
      },
      "url": "https://mmk-frontend-client.maemorkratai.workers.dev/reading/"
    }
  ],
  "sourceItems": []
}
```

### `content/dictionaries/en.json`

```json
{
  "nav.about": "About",
  "nav.projects": "Projects",
  "nav.contact": "Contact",
  "nav.menu": "Menu",
  "nav.home": "Riw, home",
  "nav.language": "Language",
  "nav.skip": "Skip to content",
  "cta.cv": "Download CV",
  "footer.contact": "Contact",
  "footer.email": "Email",
  "footer.phone": "Phone",
  "footer.linkedin": "LinkedIn",
  "footer.github": "GitHub",
  "footer.line": "LINE ID",
  "footer.noscript": "Turn on JavaScript to see this.",
  "page.about": "About",
  "page.projects": "Projects",
  "meta.titleSuffix": "Riw",
  "meta.description": "Portfolio of Sawettachat Suthum (Riw), Senior Programmer: web apps, AI workflows and automation.",
  "notFound.title": "Page not found",
  "notFound.body": "The page you are looking for does not exist.",
  "notFound.home": "Go to the home page",
  "root.redirect": "Continue to the site"
}
```

### `content/dictionaries/th.json`

```json
{
  "nav.about": "เกี่ยวกับ",
  "nav.projects": "ผลงาน",
  "nav.contact": "ติดต่อ",
  "nav.menu": "เมนู",
  "nav.home": "Riw หน้าแรก",
  "nav.language": "ภาษา",
  "nav.skip": "ข้ามไปที่เนื้อหา",
  "cta.cv": "ดาวน์โหลด CV",
  "footer.contact": "ติดต่อ",
  "footer.email": "อีเมล",
  "footer.phone": "โทรศัพท์",
  "footer.linkedin": "LinkedIn",
  "footer.github": "GitHub",
  "footer.line": "LINE ID",
  "footer.noscript": "เปิด JavaScript เพื่อดูข้อมูลนี้",
  "page.about": "เกี่ยวกับ",
  "page.projects": "ผลงาน",
  "meta.titleSuffix": "Riw",
  "meta.description": "พอร์ตโฟลิโอของ Sawettachat Suthum (Riw) Senior Programmer งานเว็บแอป AI workflow และระบบอัตโนมัติ",
  "notFound.title": "ไม่พบหน้านี้",
  "notFound.body": "ไม่มีหน้าที่คุณกำลังหา",
  "notFound.home": "กลับไปหน้าแรก",
  "root.redirect": "เข้าสู่เว็บไซต์"
}
```


## Green

Run `npx biome check --write tests/seed-content.test.ts content` then `npm test -- tests/seed-content.test.ts`. Expect one passing test.

Run `npm run check`. Expect Biome, Next type generation, strict TypeScript and the public-safe guard to exit zero.
