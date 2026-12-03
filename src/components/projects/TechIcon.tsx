import Image from "next/image";
import type { IconType } from "react-icons";
import { FaCode, FaFilm, FaMicrochip, FaPlug, FaTerminal, FaWaveSquare } from "react-icons/fa6";
import {
  SiAntdesign,
  SiBlender,
  SiCisco,
  SiClaude,
  SiCloudflare,
  SiCloudflareworkers,
  SiDotnet,
  SiFfmpeg,
  SiGooglegemini,
  SiGsap,
  SiModelcontextprotocol,
  SiNextdotjs,
  SiOpenapiinitiative,
  SiReact,
  SiRust,
  SiVite,
} from "react-icons/si";
import { findSkillIconPath } from "@/lib/skills-icons";

const aliases = new Map([
  ["Python", "Python (basic)"],
  ["Visual Basic .NET", "VB.NET"],
  ["TP-Link Omada", "TP-Link routers"],
]);

const logos = new Map<string, IconType>([
  [".NET 8", SiDotnet],
  ["ASP.NET Web Forms", SiDotnet],
  ["Ant Design", SiAntdesign],
  ["Blender", SiBlender],
  ["Cisco Catalyst 2960L", SiCisco],
  ["Claude", SiClaude],
  ["Cloudflare D1", SiCloudflare],
  ["Cloudflare Workers", SiCloudflareworkers],
  ["Codex", FaTerminal],
  ["FFmpeg", SiFfmpeg],
  ["GSAP", SiGsap],
  ["Gemini", SiGooglegemini],
  ["Higgsfield", FaFilm],
  ["HyperFrames", FaFilm],
  ["MCP", SiModelcontextprotocol],
  ["Next.js", SiNextdotjs],
  ["Next.js 16", SiNextdotjs],
  ["OpenAPI", SiOpenapiinitiative],
  ["PDM API", FaPlug],
  ["React", SiReact],
  ["Rhubarb", FaWaveSquare],
  ["Rust", SiRust],
  ["UHF RFID", FaMicrochip],
  ["Vite", SiVite],
  ["axum", SiRust],
]);

export function TechIcon({ name }: { name: string }) {
  const path = findSkillIconPath(aliases.get(name) ?? name);
  if (path) {
    return <Image src={path} alt="" width={16} height={16} className="size-4 shrink-0" />;
  }
  const Icon = logos.get(name) ?? FaCode;
  return <Icon aria-hidden="true" className="size-4 shrink-0" />;
}
