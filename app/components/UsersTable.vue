<template>
  <ModalEditUser
    :visible="showEditModal"
    :user="selectedUser"
    @close="showEditModal = false"
    @saved="handleUserUpdated"
  />

  <ModalDeleteUser
    :visible="showDeleteModal"
    :user="selectedUser"
    @close="showDeleteModal = false"
    @deleted="handleUserDeleted"
  />

  <div class="glass-card rounded-lg shadow-sm border overflow-hidden">
    <div
      class="flex items-center justify-between px-4 py-3 bg-gray-50 border-b"
    >
      <div class="flex items-center gap-2">
        <label class="text-sm text-gray-600">Tampilkan</label>
        <select
          v-model="itemsPerPage"
          class="px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
        >
          <option :value="5">5</option>
          <option :value="10">10</option>
          <option :value="20">20</option>
          <option :value="50">50</option>
          <option :value="100">100</option>
        </select>
        <span class="text-sm text-gray-600">data</span>
      </div>
      <div class="text-sm text-gray-600">
        Total:
        <span class="font-semibold">{{ filteredData.length }}</span> pegawai
      </div>
    </div>

    <div class="overflow-x-auto">
      <table class="w-full">
        <thead class="bg-gray-300">
          <tr>
            <th class="px-4 py-3 text-center text-xs font-semibold">No</th>
            <th class="px-4 py-3 text-center text-xs font-semibold">Nama</th>
            <th class="px-4 py-3 text-center text-xs font-semibold">
              No Induk
            </th>
            <th class="px-4 py-3 text-center text-xs font-semibold">Email</th>
            <th class="px-4 py-3 text-center text-xs font-semibold">Role</th>
            <th class="px-4 py-3 text-center text-xs font-semibold">Aksi</th>
          </tr>
        </thead>
        <tbody class="bg-white divide-y divide-gray-200">
          <tr
            v-for="(item, index) in paginatedData"
            :key="item.id"
            class="hover:bg-gray-50 transition-colors"
          >
            <td class="px-4 py-4 text-sm text-center">
              {{ (currentPage - 1) * itemsPerPage + index + 1 }}
            </td>
            <td class="px-4 py-4 text-sm text-center">{{ item.name }}</td>
            <td class="px-4 py-4 text-sm text-center">{{ item.no_induk }}</td>
            <td class="px-4 py-4 text-sm text-center">{{ item.email }}</td>
            <td class="px-4 py-4 text-sm text-center">
              <span
                class="px-2.5 py-1 rounded-2xl text-white font-semibold"
                :class="{
                  'bg-blue-600': item.role === 'admin',
                  'bg-green-600': item.role === 'guru',
                  'bg-red-400': item.role === 'ob',
                  'bg-gray-500': item.role === 'satpam',
                  'bg-yellow-500': item.role === 'tata-usaha',
                }"
              >
                {{ item.role }}
              </span>
            </td>
            <td class="px-4 py-4 text-sm text-center">
              <div class="flex justify-center gap-2">
                <button
                  @click="openEditModal(item)"
                  class="p-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                  title="Edit Pegawai"
                >
                  <Icon name="lucide-pencil" class="w-4 h-4" />
                </button>
                <button
                  @click="openDeleteModal(item)"
                  class="p-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
                  title="Hapus Pegawai"
                >
                  <Icon name="lucide-trash-2" class="w-4 h-4" />
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Pagination -->
    <Pagination
      :page="currentPage"
      :totalPages="totalPages"
      :visiblePages="visiblePages"
      @go-to="goToPage"
    />
  </div>
</template>

<script lang="ts" setup>
import type { User } from "~/types/main.type";

const props = defineProps<{
  data: User[];
  search: string;
  role: string;
}>();

const emit = defineEmits(["refresh"]);

const currentPage = ref(1);
const itemsPerPage = ref(10);
const maxVisiblePages = 5;

const pageSizeOptions = [5, 10, 20, 50, 100];

const showEditModal = ref(false);
const showDeleteModal = ref(false);
const selectedUser = ref<User | null>(null);

function openEditModal(user: User) {
  selectedUser.value = user;
  showEditModal.value = true;
}

function openDeleteModal(user: User) {
  selectedUser.value = user;
  showDeleteModal.value = true;
}

function handleUserUpdated() {
  showEditModal.value = false;
  selectedUser.value = null;
  emit("refresh");
}

function handleUserDeleted() {
  showDeleteModal.value = false;
  selectedUser.value = null;
  emit("refresh");
}

const filteredData = computed(() => {
  if (!props.data) return [];
  const keyword = props.search?.toLowerCase() || "";
  const roleFilter = props.role?.toLowerCase() || "";

  return props.data.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(keyword) ||
      item.no_induk.toLowerCase().includes(keyword) ||
      item.email.toLowerCase().includes(keyword);

    const matchesRole = roleFilter
      ? item.role.toLowerCase() === roleFilter
      : true;

    return matchesSearch && matchesRole;
  });
});

const totalPages = computed(() =>
  Math.ceil(filteredData.value.length / itemsPerPage.value),
);

const paginatedData = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage.value;
  return filteredData.value.slice(start, start + itemsPerPage.value);
});

const visiblePages = computed(() => {
  let startPage = Math.max(
    1,
    currentPage.value - Math.floor(maxVisiblePages / 2),
  );
  let endPage = startPage + maxVisiblePages - 1;

  if (endPage > totalPages.value) {
    endPage = totalPages.value;
    startPage = Math.max(1, endPage - maxVisiblePages + 1);
  }

  const pages = [];
  for (let i = startPage; i <= endPage; i++) {
    pages.push(i);
  }
  return pages;
});

function goToPage(page: number) {
  if (page < 1 || page > totalPages.value) return;
  currentPage.value = page;
}

watch(
  () => [props.search, props.role],
  () => {
    currentPage.value = 1;
  },
);

watch(itemsPerPage, () => {
  currentPage.value = 1;
});
</script>
