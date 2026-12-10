<template>
  <div class="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 mb-6">
    <div class="flex flex-col justify-center items-center sm:flex-row gap-4">
      <div class="flex-1">
        <div class="relative">
          <icon
            name="lucide-search"
            class="absolute left-3 top-1/2 -translate-y-1/2"
          />
          <input
            type="text"
            placeholder="Cari nama atau Nomor Induk..."
            v-model="search"
            class="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            @input="emitSearch"
          />
        </div>
      </div>
      <div class="sm:w-48" v-if="showRoleFilter !== false">
        <select
          v-model="role"
          class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white"
          @change="emitRole"
        >
          <option value="">Semua Role</option>
          <option value="admin">Admin</option>
          <option value="guru">Guru</option>
          <option value="satpam">Satpam</option>
          <option value="ob">OB</option>
          <option value="tata-usaha">Tata Usaha</option>
        </select>
      </div>
      <div class="sm:w-48">
        <input
          id="tanggal"
          v-model="tanggal"
          type="date"
          class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
          @change="emitTanggal"
        />
      </div>
      <div class="flex items-end">
        <button
          @click="emit('addUser')"
          class="bg-primary-dark hover:bg-secondary-dark text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
        >
          <icon name="lucide-plus" class="text-white" />
          Tambah Pegawai
        </button>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
const props = withDefaults(
  defineProps<{
    tanggal: string;
    search: string;
    role: string;
    showRoleFilter?: boolean;
  }>(),
  {
    showRoleFilter: true,
  },
);

const emit = defineEmits([
  "update:tanggal",
  "update:search",
  "update:role",
  "addUser",
]);

const tanggal = ref(props.tanggal);
const search = ref(props.search);
const role = ref(props.role);

const emitTanggal = () => {
  emit("update:tanggal", tanggal.value);
};

const emitSearch = () => {
  emit("update:search", search.value);
};

const emitRole = () => {
  emit("update:role", role.value);
};

watch(
  () => props.tanggal,
  (val) => (tanggal.value = val),
);

watch(
  () => props.search,
  (val) => (search.value = val),
);

watch(
  () => props.role,
  (val) => (role.value = val),
);

watch(tanggal, (val) => {
  emit("update:tanggal", val);
});

watch(search, (val) => {
  emit("update:search", val);
});

watch(role, (val) => {
  emit("update:role", val);
});
</script>
