import logoAsset from "@/assets/logo-rclub.png.asset.json";

const logoSrc = logoAsset.url;

export function RClubLogo({ className = "" }: { className?: string }) {
  return (
    <img
      src={logoSrc}
      alt="R Club Reencontro"
      className={className}
      style={{ display: "block", width: "100%", height: "100%", objectFit: "contain" }}
    />
  );
}
