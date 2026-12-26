import { z } from 'zod';

const text = (max) => z.string().trim().max(max).optional().default('');
export const email = z.string().trim().toLowerCase().email('Enter a valid email address').max(200);
export const password = z.string().min(10, 'Use at least 10 characters').max(72)
  .regex(/[A-Za-z]/, 'Include a letter').regex(/\d/, 'Include a number');

const base = {
  name: z.string().trim().min(2, 'Enter your name').max(100),
  email,
  phone: z.string().trim().max(30).regex(/^[0-9+()\-\s]*$/, 'Enter a valid phone number').optional().default(''),
  service: text(120),
  company_url_hp: z.string().max(0).optional(), // honeypot
};
export const contactSchema = z.object({ ...base, website: text(200), message: z.string().trim().min(5, 'Tell us a little more').max(3000) });
export const auditSchema = z.object({
  ...base,
  website: z.string().trim().min(4, 'Enter your website URL').max(200)
    .regex(/^(https?:\/\/)?([a-z0-9-]+\.)+[a-z]{2,}(\/\S*)?$/i, 'Enter a valid website URL'),
  business: text(150),
  message: text(3000),
});
export const loginSchema = z.object({ email, password: z.string().min(1).max(200) });
