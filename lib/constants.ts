import type { DeviceStatus } from "@prisma/client";

export const DEVICE_STATUS_LABELS: Record<DeviceStatus, string> = {
  RECEIVED: "Received",
  DIAGNOSING: "Diagnosing",
  REPAIRING: "Repairing",
  WAITING_ON_PARTS: "Waiting on Parts",
  READY: "Ready",
  DISTRIBUTED: "Distributed",
  RECYCLED: "Recycled",
};

export const ROLE_LABELS = {
  ADMIN: "Admin",
  VOLUNTEER: "Volunteer",
  INTAKE_STAFF: "Intake Staff",
} as const;
