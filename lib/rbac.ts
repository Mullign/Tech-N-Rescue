import type { Role } from "@prisma/client";

export function isAdmin(role: Role) {
  return role === "ADMIN";
}

export function canAccessAdmin(role: Role) {
  return role === "ADMIN";
}

export function canCreateDevice(role: Role) {
  return role === "ADMIN" || role === "INTAKE_STAFF";
}

export function canDeleteDevice(role: Role) {
  return role === "ADMIN";
}

export function canLogDistribution(role: Role) {
  return role === "ADMIN" || role === "VOLUNTEER";
}

export function canAssignRepairs(role: Role) {
  return role === "ADMIN" || role === "VOLUNTEER";
}

export function canAddRepairContent(role: Role) {
  return role === "ADMIN" || role === "VOLUNTEER";
}
