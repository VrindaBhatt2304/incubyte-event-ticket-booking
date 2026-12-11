import { z } from "zod";
export const registerSchema = z
  .object({
    name: z.string().trim().min(2),
    email: z.string().trim().email().toLowerCase(),
    password: z.string().min(8),
  })
  .strict();
export const loginSchema = z
  .object({
    email: z.string().email().toLowerCase(),
    password: z.string().min(1),
  })
  .strict();
export const eventSchema = z
  .object({
    code: z
      .string()
      .trim()
      .min(2)
      .max(30)
      .transform((v) => v.toUpperCase()),
    name: z.string().trim().min(2),
    venue: z.string().trim().min(2),
    category: z.enum(["concert", "conference", "sports", "theatre", "other"]),
    date: z.coerce.date(),
    price: z.number().finite().nonnegative(),
    seatsAvailable: z.number().int().nonnegative(),
    description: z.string().max(2000).optional(),
    imageUrl: z.string().url().or(z.literal("")).optional(),
  })
  .strict();
export const eventUpdateSchema = eventSchema
  .partial()
  .refine((o) => Object.keys(o).length > 0, "At least one field required");
export const ticketsSchema = z
  .object({ tickets: z.number().int().min(1) })
  .strict();
export const seatsSchema = z
  .object({ seats: z.number().int().min(1) })
  .strict();
