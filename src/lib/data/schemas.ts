import { z } from 'zod';

export const orderSchema = z.object({
	name: z.string().trim().min(2, 'checkout.validation.name'),
	email: z.string().trim().email('checkout.validation.email'),
	phone: z.string().trim().min(7, 'checkout.validation.phone'),
	country: z.string().trim().min(2, 'checkout.validation.country'),
	city: z.string().trim().min(2, 'checkout.validation.city'),
	address: z.string().trim().min(4, 'checkout.validation.address'),
	comment: z.string().trim().max(500).optional().default('')
});

export type OrderFormValues = z.input<typeof orderSchema>;
export type ValidatedOrderCustomer = z.output<typeof orderSchema>;
