export const brand = {
  name: "ZCHPC",
  fullName: "Zimbabwe Center for Higher Performance Computing",
  portalName: "ZCHPC Board Management Portal",
  tagline: "Accelerating Innovation through Supercomputing",
  website: "https://zchpc.ac.zw/",
} as const;

const assetBase = import.meta.env.BASE_URL;

export const brandAssets = {
  logo: `${assetBase}zchpc-logo-blue.png`,
  logoWhite: `${assetBase}zchpc-logo-white.png`,
} as const;
