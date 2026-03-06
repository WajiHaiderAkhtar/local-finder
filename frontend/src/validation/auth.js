import { z } from 'zod';

const MIN_PASSWORD_LENGTH = 6;

export const loginSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Invalid email'),
  password: z.string().min(1, 'Password is required').min(MIN_PASSWORD_LENGTH, `Password must be at least ${MIN_PASSWORD_LENGTH} characters`),
});

export const userRegisterSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().min(1, 'Email is required').email('Invalid email'),
  password: z.string().min(MIN_PASSWORD_LENGTH, `Password must be at least ${MIN_PASSWORD_LENGTH} characters`),
  number: z.string().optional(),
});

export const retailerRegisterSchema = z.object({
  ownerName: z.string().min(1, 'Owner name is required'),
  shopName: z.string().min(1, 'Shop name is required'),
  email: z.string().min(1, 'Email is required').email('Invalid email'),
  password: z.string().min(MIN_PASSWORD_LENGTH, `Password must be at least ${MIN_PASSWORD_LENGTH} characters`),
  ownerNumber: z.string().optional(),
  shopCategory: z.string().optional(),
  longitude: z.number().optional(),
  latitude: z.number().optional(),
});

export function getFirstError(result) {
  if (result.success) return null;
  const first = result.error.issues[0];
  return first ? first.message : 'Validation failed';
}
