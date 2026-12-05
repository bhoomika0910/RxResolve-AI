/**
 * Role resolution and portal navigation helpers.
 *
 * Uses backend `user.role` if provided, otherwise maps the existing seeded
 * usernames ("admin", "staff", or "customer"/"patient") without inventing
 * fake users or altering backend authentication.
 */

export const ROLES = {
  ADMIN: "admin",
  STAFF: "staff",
  CUSTOMER: "customer",
};

export function getUserRole(user) {
  if (!user) return null;
  const explicitRole = String(user.role || "").trim().toLowerCase();
  if (explicitRole === ROLES.ADMIN) return ROLES.ADMIN;
  if (explicitRole === ROLES.CUSTOMER || explicitRole === "patient") return ROLES.CUSTOMER;
  if (explicitRole === ROLES.STAFF) return ROLES.STAFF;

  const username = String(user.username || "").trim().toLowerCase();
  if (username === "admin") return ROLES.ADMIN;
  if (username === "customer" || username === "patient") return ROLES.CUSTOMER;
  return ROLES.STAFF;
}

export function getPortalBasePath(role) {
  if (role === ROLES.ADMIN) return "/admin";
  if (role === ROLES.CUSTOMER) return "/customer";
  return "/staff";
}

export const PORTAL_META = {
  [ROLES.ADMIN]: {
    label: "Admin Portal",
    subtitle: "Operations & Governance",
    badgeClass: "portal-badge-admin",
  },
  [ROLES.STAFF]: {
    label: "Staff Portal",
    subtitle: "Case & PA Processing",
    badgeClass: "portal-badge-staff",
  },
  [ROLES.CUSTOMER]: {
    label: "Patient Portal",
    subtitle: "Claim Support",
    badgeClass: "portal-badge-customer",
  },
};
