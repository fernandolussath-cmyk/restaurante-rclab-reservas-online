declare module "*.asset.json" {
  const asset: { url: string; [key: string]: string | number };
  export default asset;
}
