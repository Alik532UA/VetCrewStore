<script lang="ts">
	import { orderSchema, type OrderFormValues } from '#lib/data/schemas.ts';
	import { type OrderItem, type OrderReceipt } from '#lib/data/types.ts';
	import { t, type TranslationKey } from '#lib/i18n/index.ts';
	import { track } from '#lib/services/analytics.ts';
	import { cart } from '#lib/services/cart.svelte.ts';
	import { isDemoCheckout } from '#lib/services/orderService.ts';
	import { placeOrder } from '#lib/services/placeOrder.ts';
	import { settings } from '#lib/services/settings.svelte.ts';
	import Button from '#lib/components/ui/Button.svelte';
	import Icon from '#lib/components/ui/Icon.svelte';

	interface Props {
		onSuccess: (receipt: OrderReceipt) => void;
	}

	let { onSuccess }: Props = $props();

	let formData = $state<OrderFormValues>({
		name: '',
		email: '',
		phone: '',
		country: '',
		city: '',
		address: '',
		comment: ''
	});

	const uid = $props.id();
	const fieldId = (name: keyof OrderFormValues) => `${uid}-${name}`;
	const errorId = (name: keyof OrderFormValues) => `${uid}-${name}-error`;

	let errors = $state<Partial<Record<keyof OrderFormValues, string>>>({});
	let submitting = $state(false);
	let submitFailed = $state(false);

	interface FieldSpec {
		name: Exclude<keyof OrderFormValues, 'comment'>;
		labelKey: TranslationKey;
		type: 'text' | 'email' | 'tel';
		autocomplete: AutoFill;
		placeholderKey?: TranslationKey;
		placeholderLiteral?: string;
	}

	const FIELDS: readonly FieldSpec[] = [
		{
			name: 'name',
			labelKey: 'checkout.form.name',
			type: 'text',
			autocomplete: 'name',
			placeholderKey: 'checkout.form.name.placeholder'
		},
		{
			name: 'email',
			labelKey: 'checkout.form.email',
			type: 'email',
			autocomplete: 'email',
			placeholderLiteral: 'name@example.com'
		},
		{
			name: 'phone',
			labelKey: 'checkout.form.phone',
			type: 'tel',
			autocomplete: 'tel',
			placeholderLiteral: '+380...'
		},
		{
			name: 'country',
			labelKey: 'checkout.form.country',
			type: 'text',
			autocomplete: 'country-name',
			placeholderKey: 'checkout.form.country.placeholder'
		},
		{
			name: 'city',
			labelKey: 'checkout.form.city',
			type: 'text',
			autocomplete: 'address-level2',
			placeholderKey: 'checkout.form.city.placeholder'
		},
		{
			name: 'address',
			labelKey: 'checkout.form.address',
			type: 'text',
			autocomplete: 'street-address',
			placeholderKey: 'checkout.form.address.placeholder'
		}
	];

	const orderItems = $derived<OrderItem[]>(
		cart.lines.map((line) => ({
			slug: line.product.slug,
			sku: line.product.sku,
			name: line.product.name[settings.locale],
			size: line.size,
			color: line.color,
			quantity: line.quantity,
			unitPriceUsd: line.product.priceUsd
		}))
	);

	const subtotalUsd = $derived(
		orderItems.reduce((sum, item) => sum + item.unitPriceUsd * item.quantity, 0)
	);

	async function handleSubmit(e: Event) {
		e.preventDefault();
		if (submitting) return;
		submitFailed = false;
		const parsed = orderSchema.safeParse(formData);

		if (!parsed.success) {
			const flattened = parsed.error.flatten();
			const fieldErrors: Partial<Record<keyof OrderFormValues, string>> = {};
			for (const [key, messages] of Object.entries(flattened.fieldErrors)) {
				if (messages && messages.length > 0) {
					fieldErrors[key as keyof OrderFormValues] = messages[0];
				}
			}
			errors = fieldErrors;
			return;
		}

		if (orderItems.length === 0) return;

		errors = {};
		submitting = true;
		try {
			const accepted = await placeOrder(
				{
					customer: parsed.data,
					items: orderItems,
					subtotalUsd,
					locale: settings.locale,
					createdAt: new Date().toISOString()
				},
				(receipt) => {
					track('place_order', {
						order_id: receipt.orderId,
						items_count: receipt.items.reduce((n, i) => n + i.quantity, 0),
						subtotal_usd: receipt.subtotalUsd
					});
					onSuccess(receipt);
				}
			);
			submitFailed = !accepted;
		} finally {
			submitting = false;
		}
	}
</script>

<form
	class="checkout-form glass-card"
	onsubmit={handleSubmit}
	novalidate
	data-testid="checkout-form"
>
	{#if isDemoCheckout}
		<div class="checkout-demo-note" role="note" data-testid="checkout-demo-message">
			<strong class="checkout-demo-note__title">{t('checkout.stubModeTitle')}</strong>
			<p class="checkout-demo-note__text">{t('checkout.stubModeBanner')}</p>
		</div>
	{/if}

	<h2 class="checkout-heading">{t('checkout.shipping.title')}</h2>
	<div class="form-grid">
		{#each FIELDS as field (field.name)}
			{@const err = errors[field.name]}
			<div class="form-group">
				<label for={fieldId(field.name)}>{t(field.labelKey)}</label>
				<input
					id={fieldId(field.name)}
					type={field.type}
					autocomplete={field.autocomplete}
					bind:value={formData[field.name]}
					aria-invalid={Boolean(err)}
					aria-describedby={err ? errorId(field.name) : undefined}
					placeholder={field.placeholderKey ? t(field.placeholderKey) : field.placeholderLiteral}
					data-testid="checkout-{field.name}-input"
				/>
				{#if err}
					<span
						class="error-text"
						id={errorId(field.name)}
						role="alert"
						data-testid="checkout-{field.name}-error"
					>
						{t(err as TranslationKey)}
					</span>
				{/if}
			</div>
		{/each}

		<div class="form-group form-group--full">
			<label for={fieldId('comment')}>{t('checkout.form.comment')}</label>
			<textarea
				id={fieldId('comment')}
				rows="3"
				bind:value={formData.comment}
				placeholder={t('checkout.form.comment.placeholder')}
				data-testid="checkout-comment-textarea"></textarea>
		</div>
	</div>

	<div class="checkout-submit">
		{#if submitFailed}
			<p class="error-text checkout-submit__error" role="alert" data-testid="checkout-submit-error">
				{t('checkout.submitError')}
			</p>
		{/if}
		<Button
			type="submit"
			size="lg"
			disabled={submitting}
			class="checkout-submit__btn"
			data-testid="checkout-submit-btn"
		>
			<Icon name="shopping-bag" size="1.2rem" />
			<span>{t(isDemoCheckout ? 'checkout.form.submitDemo' : 'checkout.form.submit')}</span>
		</Button>
	</div>
</form>

<style>
	.checkout-form {
		padding: var(--space-xl);
	}

	.checkout-heading {
		margin: 0 0 var(--space-lg);
		font-family: var(--font-accent);
		font-size: 1.4rem;
	}

	.form-grid {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: var(--space-lg);
	}

	.form-group {
		display: flex;
		flex-direction: column;
		gap: 6px;
		min-width: 0;
	}

	.form-group--full {
		grid-column: 1 / -1;
	}

	label {
		font-weight: 700;
		font-size: 0.92rem;
	}

	input,
	textarea {
		width: 100%;
		padding: 12px 14px;
		border-radius: var(--radius-md);
		background: var(--color-bg-card);
		border: 1px solid var(--color-field-border);
		color: var(--color-text);
		font-family: inherit;
		font-size: 1rem;
	}

	input:hover,
	textarea:hover {
		border-color: var(--color-field-border-hover);
	}

	.error-text {
		color: var(--color-error);
		font-size: 0.84rem;
		font-weight: 600;
	}

	.checkout-demo-note {
		margin: 0 0 var(--space-lg);
		padding: var(--space-md);
		border: 2px solid var(--color-primary-on-surface);
		border-radius: var(--radius-md);
		background: var(--color-bg-card);
		color: var(--color-text);
		line-height: 1.45;
	}

	.checkout-demo-note__title {
		font-size: 1.1rem;
	}

	.checkout-demo-note__text {
		margin: 6px 0 0;
	}

	.checkout-submit {
		margin-top: var(--space-lg);
	}

	.checkout-submit__error {
		margin: 0 0 var(--space-md);
	}

	:global(.checkout-submit__btn) {
		width: 100%;
		gap: 8px;
	}

	@media (max-width: 768px) {
		.form-grid {
			grid-template-columns: 1fr;
		}
	}
</style>
