import logoSvg from "@/assets/logo-rclub-embedded.svg?raw";

export function RClubLogo({ className = "" }: { className?: string }) {
  return (
    <span
      aria-label="R Club Reencontro"
      role="img"
      className={className}
      style={{ display: "inline-block", lineHeight: 0 }}
      dangerouslySetInnerHTML={{ __html: logoSvg }}
    />
  );
}
