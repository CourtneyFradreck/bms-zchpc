# ZCHPC branding

Organization name used in this deployment: **Zimbabwe Center for Higher Performance Computing**.
Product name: **ZCHPC Board Management Portal**.
Website: [zchpc.ac.zw](https://zchpc.ac.zw/).

The official website assets were retrieved on 26 October 2026 and are served locally:

| Asset | Official source | Local file |
| --- | --- | --- |
| Blue logo | https://zchpc.ac.zw/build/assets/images/brand/hpc_blue.png | `artifacts/easyboard/public/zchpc-logo-blue.png` |
| White logo | https://zchpc.ac.zw/build/assets/images/brand/hpc_white.png | `artifacts/easyboard/public/zchpc-logo-white.png` |
| Favicon | https://zchpc.ac.zw/build/assets/images/brand/favicon.ico | `artifacts/easyboard/public/favicon.ico` |

The palette comes from the website's `build/assets/app-0374ed60.css`:

| Role | Website value | Hex |
| --- | --- | --- |
| Primary blue | `--primary-rgb: 20, 87, 230` | `#1457E6` |
| Secondary orange | `--secondary-rgb: 247, 131, 38` | `#F78326` |
| Navy | `--color-dark: #03123e` | `#03123E` |

Frontend identity and assets live in `artifacts/easyboard/src/lib/brand.ts`; theme colors
live in `src/index.css`. `BrandLogo` renders the original artwork with its aspect ratio
preserved. The white logo includes transparent padding, handled by its display container.
The social card source is `social/card.html`; its 1200 × 630 render is `public/opengraph.png`.

Existing database connection names and cryptographic payload/version identifiers remain
compatible with earlier installations. The upstream MIT license, attribution, and historical
security notes are retained. These are implementation and provenance records, not portal branding.
Legacy default organization names are displayed using the ZCHPC identity without rewriting records.
