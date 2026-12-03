<script lang="ts">
	import ProductProfile from '#lib/components/product/ProductProfile.svelte';

	let { data } = $props();
</script>

<ProductProfile product={data.product} />
