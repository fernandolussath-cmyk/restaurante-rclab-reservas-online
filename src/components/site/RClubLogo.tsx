import logoAsset from "@/assets/logo-rclub.png.asset.json";

const logoSrc = logoAsset.url;

export function RClubLogo({ className = "" }: { className?: string }) {
  return <img src={logoSrc} alt="R Club Reencontro" className={`block object-contain ${className}`} />;
}
