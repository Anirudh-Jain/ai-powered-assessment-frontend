import type { Role } from "./types";

// The API calls these roles "teacher" and "student". The app isn't only for
// schools, so people see these names and web addresses instead.
export const ROLES: Record<Role, { name: string; home: string }> = {
  teacher: { name: "creator", home: "/creator" },
  student: { name: "participant", home: "/participant" },
};
