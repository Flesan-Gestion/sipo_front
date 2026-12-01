<template>
	<Calendar
		:modelValue="modelValue"
		dateFormat="dd-mm-yy"
		showIcon
		:maxDate="maxFecha"
		:class="inputClass"
		class="sipo-fecha-nacimiento"
		@update:modelValue="onUpdate"
	>
		<template #date="{ date }">
			<span
				class="sipo-fn-day"
				v-tooltip.top="{ value: MENSAJE, disabled: date.selectable !== false }"
			>{{ date.day }}</span>
		</template>
	</Calendar>
</template>

<script setup lang="ts">
import { computed } from 'vue';

const MENSAJE = 'Comunícate con RRHH, esta fecha corresponde a una persona menor de 18 años';

const props = defineProps<{
	modelValue: Date | null;
	inputClass?: string | string[] | Record<string, boolean>;
}>();

const emit = defineEmits<{
	(e: 'update:modelValue', value: Date | null): void;
}>();

const maxFecha = computed(() => {
	const d = new Date();
	d.setHours(0, 0, 0, 0);
	d.setFullYear(d.getFullYear() - 18);
	return d;
});

const onUpdate = (value: Date | null) => {
	if (value instanceof Date && value > maxFecha.value) {
		emit('update:modelValue', null);
		return;
	}
	emit('update:modelValue', value);
};
</script>

<style>
.sipo-fecha-nacimiento .p-datepicker-calendar td span.p-disabled {
	pointer-events: auto;
	cursor: not-allowed;
}
</style>
