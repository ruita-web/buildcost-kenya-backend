import { z } from 'zod';

export const signupSchema = z.object({
  body: z.object({
    email: z.string().email('Invalid email address'),
    password: z.string().min(8, 'Password must be at least 8 characters long'),
    fullName: z.string().min(2, 'Full name must be at least 2 characters long'),
  }),
});

export const loginSchema = z.object({
  body: z.object({
    email: z.string().email('Invalid email address'),
    password: z.string(),
  }),
});

export const resetPasswordSchema = z.object({
  body: z.object({
    email: z.string().email('Invalid email address'),
  }),
});

export const updatePasswordSchema = z.object({
  body: z.object({
    password: z.string().min(8, 'Password must be at least 8 characters long'),
  }),
});

export const estimateSchema = z.object({
  body: z.object({
    county: z.string().min(2),
    house_type: z.enum(['bungalow', 'maisonette']),
    bedrooms: z.number().int().min(1),
    sqm: z.number().positive(),
    finish_level: z.enum(['standard', 'high_end', 'luxury']),
    roof_type: z.enum(['iron_sheets', 'tiles', 'concrete']),
    foundation_type: z.enum(['standard', 'raft', 'piled']),
    extras: z.array(z.string()),
  }),
});
