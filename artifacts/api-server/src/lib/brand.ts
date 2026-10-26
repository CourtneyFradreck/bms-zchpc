export const ORGANIZATION_NAME = "Zimbabwe Center for Higher Performance Computing";

/** Replace the original installation placeholders without changing custom names. */
export function organizationDisplayName(name?: string | null): string {
  if (!name || name === "My Organization" || name === "Meridian Energy Group") {
    return ORGANIZATION_NAME;
  }
  return name;
}
