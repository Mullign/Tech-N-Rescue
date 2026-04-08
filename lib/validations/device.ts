import { DeviceStatus } from "@prisma/client";
import { z } from "zod";

export const deviceStatusSchema = z.nativeEnum(DeviceStatus);

export const createDeviceSchema = z.object({
  deviceType: z.string().min(1, "Device type is required"),
  brand: z.string().min(1, "Brand is required"),
  model: z.string().min(1, "Model is required"),
  serialNumber: z.string().optional().nullable(),
  condition: z.string().min(1, "Condition is required"),
  donorName: z.string().optional().nullable(),
  donorContact: z.string().optional().nullable(),
  intakeNotes: z.string().optional().nullable(),
  status: deviceStatusSchema.optional(),
  intakeDate: z.coerce.date().optional(),
});

export const updateDeviceSchema = createDeviceSchema.partial().extend({
  assignedToId: z.string().nullable().optional(),
});

export const repairNoteSchema = z.object({
  note: z.string().min(1, "Note is required"),
});

export const partSchema = z.object({
  partName: z.string().min(1, "Part name is required"),
  quantity: z.coerce.number().int().positive(),
  cost: z.coerce.number().min(0),
});

export const assignSchema = z.object({
  assignedToId: z.string().nullable(),
});

export const distributionSchema = z.object({
  deviceId: z.string().min(1),
  recipientType: z.string().min(1),
  recipientName: z.string().min(1),
  distributionDate: z.coerce.date(),
  notes: z.string().optional().nullable(),
});

export const createUserSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8, "Password must be at least 8 characters"),
  name: z.string().optional(),
  role: z.enum(["ADMIN", "VOLUNTEER", "INTAKE_STAFF"]),
});

export const updateUserRoleSchema = z.object({
  role: z.enum(["ADMIN", "VOLUNTEER", "INTAKE_STAFF"]),
});
