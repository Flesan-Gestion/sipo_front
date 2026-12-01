<template>
	<div class="relative w-full flex-1">
		<FlesanLoaderInline v-if="isPageLoading" class="sipo-page-loader" />
		<div v-show="!isPageLoading" class="absolute top-0 bottom-0 left-0 right-0">
			<DataTable
				:value="rangosFiltrados"
				dataKey="id"
				:rows="20"
				scrollable
				paginator
				:rowsPerPageOptions="[10, 20, 50]"
				paginatorTemplate="RowsPerPageDropdown FirstPageLink PrevPageLink CurrentPageReport NextPageLink LastPageLink"
				currentPageReportTemplate="Página {currentPage} de {totalPages}"
				showGridlines
				stripedRows
				class="p-datatable-sm overflow-auto sip-config-rangos-table"
				tableStyle="min-width: 40rem"
			>
				<template #empty>
					<div class="w-full flex justify-content-center py-4">
						<span>No hay sueldos por cargo definidos.</span>
					</div>
				</template>

				<template #header>
					<div class="flex flex-column gap-3 w-full pb-2">
						<div class="flex justify-content-between align-items-start flex-wrap gap-2 w-full">
							<div>
								<h4 class="m-0 text-xl font-semibold text-gray-900">
									SOLICITUD DE INCORPORACIÓN PERSONAL
								</h4>
								<small class="text-xs text-gray-500 font-semibold">
									Sueldo Líquido por Cargo (Ficha de Ingreso)
								</small>
							</div>
							<Button
								label="Agregar sueldo"
								icon="pi pi-plus"
								severity="success"
								@click="abrirModal()"
							/>
						</div>
						<div class="col-12 md:col-6 lg:col-4 p-0">
							<InputGroup>
								<InputGroupAddon><i class="pi pi-search" /></InputGroupAddon>
								<InputText v-model="filtro" placeholder="Buscar cargo" class="w-full" />
							</InputGroup>
						</div>
					</div>
				</template>

				<Column header="ACCIONES" style="width: 8rem" bodyClass="text-center" headerClass="text-center">
					<template #body="{ data }">
						<div class="flex justify-content-center gap-1">
							<Button
								icon="pi pi-pencil"
								severity="warning"
								size="small"
								v-tooltip.top="'Editar'"
								@click="abrirModal(data)"
							/>
							<Button
								icon="pi pi-trash"
								severity="danger"
								size="small"
								v-tooltip.top="'Eliminar'"
								@click="onEliminar(data)"
							/>
						</div>
					</template>
				</Column>
				<Column field="cargo" header="CARGO" />
				<Column header="SUELDO" bodyClass="text-right">
					<template #body="{ data }">{{ formatMontoCl(data.sueldo) }}</template>
				</Column>
				<Column header="ACTUALIZADO">
					<template #body="{ data }">
						<div class="flex flex-column">
							<span>{{ data.actualizado_por || '—' }}</span>
							<small class="text-color-secondary">{{ formatFechaHora(data.updated_at) }}</small>
						</div>
					</template>
				</Column>
			</DataTable>
		</div>

		<Dialog
			v-model:visible="modalVisible"
			modal
			:header="editando ? 'EDITAR SUELDO' : 'NUEVO SUELDO'"
			:style="{ width: '32rem' }"
		>
			<div class="flex flex-column gap-3">
				<div class="flex flex-column gap-1">
					<label class="text-sm font-semibold">Cargo (*)</label>
					<Dropdown
						v-model="form.cargo"
						:options="cargoOptions"
						optionLabel="label"
						optionValue="value"
						placeholder="Seleccionar"
						filter
						class="w-full"
						:invalid="enviado && !form.cargo"
					/>
				</div>
				<div class="flex flex-column gap-1">
					<label class="text-sm font-semibold">Sueldo líquido (*)</label>
					<InputNumber
						v-model="form.sueldo"
						mode="currency"
						currency="CLP"
						locale="es-CL"
						:min="1"
						:max="SUELDO_MAX"
						class="w-full"
						:invalid="enviado && !form.sueldo"
					/>
				</div>
			</div>
			<template #footer>
				<Button label="Cancelar" severity="danger" text @click="modalVisible = false" />
				<Button label="Guardar" severity="success" :loading="guardando" @click="onGuardar" />
			</template>
		</Dialog>
	</div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';
import { useGlobalStore } from '../../../store/global';
import FlesanLoaderInline from '../../../components/FlesanLoaderInline.vue';
import { ToastSeverityMessageEnum } from '../../../shared/interfaces/toast-message.interface';
import { formatMontoCl } from '../../../utils/formatters';
import {
	SipoConfigCargoCatalogo,
	SipoConfigCargosService,
} from '../services/SipoConfigCargosService';
import { SipoRangoSueldo } from '../services/SipoFichasService';

const SUELDO_MAX = 99_999_999;

const global = useGlobalStore();
const isPageLoading = ref(false);
const rangos = ref<SipoRangoSueldo[]>([]);
const catalogo = ref<SipoConfigCargoCatalogo[]>([]);
const filtro = ref('');
const modalVisible = ref(false);
const guardando = ref(false);
const enviado = ref(false);
const editandoId = ref<number | null>(null);
const form = reactive({
	cargo: null as string | null,
	sueldo: null as number | null,
});

const editando = computed(() => editandoId.value != null);

const rangosFiltrados = computed(() => {
	const texto = filtro.value.trim().toUpperCase();
	if (!texto) return rangos.value;
	return rangos.value.filter((r) => r.cargo.includes(texto));
});

const cargoOptions = computed(() => {
	const nombres = new Set(
		catalogo.value.map((c) => String(c.nombre || '').trim().toUpperCase()).filter(Boolean)
	);
	if (form.cargo) nombres.add(form.cargo);
	return [...nombres].sort((a, b) => a.localeCompare(b, 'es')).map((n) => ({ label: n, value: n }));
});

const formatFechaHora = (value?: string | null) => {
	if (!value) return '';
	const d = new Date(value);
	if (Number.isNaN(d.getTime())) return value;
	return d.toLocaleString('es-CL', {
		day: '2-digit',
		month: '2-digit',
		year: 'numeric',
		hour: '2-digit',
		minute: '2-digit',
	});
};

const errorMensaje = (err: any, fallback: string) => {
	const data = err?.response?.data ?? err;
	const campos = data?.data;
	if (campos && typeof campos === 'object') {
		const primero = Object.values(campos).flat()[0];
		if (primero) return String(primero);
	}
	return String(data?.detail || data?.message || fallback);
};

const loadRangos = async () => {
	isPageLoading.value = true;
	try {
		const res = await SipoConfigCargosService.getRangosSueldo();
		if (Number(res?.status) !== 200) throw res;
		rangos.value = res.data?.rangos ?? [];
		catalogo.value = res.data?.catalogo ?? [];
	} catch (err) {
		global.utl.genCustomeToast(
			ToastSeverityMessageEnum.ERROR,
			'Sueldos por cargo',
			errorMensaje(err, 'No se pudieron cargar los sueldos.')
		);
	} finally {
		isPageLoading.value = false;
	}
};

const abrirModal = (rango?: SipoRangoSueldo) => {
	enviado.value = false;
	editandoId.value = rango?.id ?? null;
	form.cargo = rango?.cargo ?? null;
	form.sueldo = rango?.sueldo ?? null;
	modalVisible.value = true;
};

const onGuardar = async () => {
	enviado.value = true;
	if (!form.cargo || !form.sueldo) return;
	guardando.value = true;
	const payload = { cargo: form.cargo, sueldo: form.sueldo };
	try {
		const res = editandoId.value
			? await SipoConfigCargosService.updateRangoSueldo(editandoId.value, payload)
			: await SipoConfigCargosService.createRangoSueldo(payload);
		if (Number(res?.status) !== 200) throw res;
		global.utl.genToast(global.tstType.REGISTER_SUCCESS);
		modalVisible.value = false;
		await loadRangos();
	} catch (err) {
		global.utl.genCustomeToast(
			ToastSeverityMessageEnum.ERROR,
			'Sueldos por cargo',
			errorMensaje(err, 'No se pudo guardar el sueldo.')
		);
	} finally {
		guardando.value = false;
	}
};

const onEliminar = (rango: SipoRangoSueldo) => {
	global.utl.showConfirmation({
		message: `¿Eliminar el sueldo de ${rango.cargo}?`,
		accept: async () => {
			try {
				const res = await SipoConfigCargosService.deleteRangoSueldo(rango.id);
				if (Number(res?.status) !== 200) throw res;
				global.utl.genToast(global.tstType.REGISTER_SUCCESS);
				await loadRangos();
			} catch (err) {
				global.utl.genCustomeToast(
					ToastSeverityMessageEnum.ERROR,
					'Sueldos por cargo',
					errorMensaje(err, 'No se pudo eliminar el sueldo.')
				);
			}
		},
		reject: () => {},
	});
};

onMounted(loadRangos);
</script>

<style scoped>
.sip-config-rangos-table :deep(.p-datatable-thead > tr > th) {
	background-color: #f3f4f6;
	color: #252527;
	font-weight: 600;
	border-color: #e5e7eb;
}
</style>
