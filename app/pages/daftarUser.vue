<template>
  <div class="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50">
    <HeaderPanel @exportAttendance="showModalExport = true" />

    <div class="flex flex-col gap-4 p-5">

      <!-- FORM TAMBAH / EDIT -->
      <div v-if="mode !== 'idle'" class="rounded-2xl border border-gray-100 bg-white p-6 shadow-lg">
        <div class="mb-4 flex items-center justify-between">
          <h2 class="text-lg font-semibold text-primary-dark">
            {{ mode === 'tambah' ? 'Tambah Jadwal Guru' : 'Edit Jadwal Guru' }}
          </h2>

          <button type="button" class="text-sm text-gray-500 hover:text-gray-700" @click="cancelForm">
            Batal
          </button>
        </div>

        <div class="grid grid-cols-1 gap-4 md:grid-cols-2">

          <!-- Nama Guru -->
          <div>
            <label class="mb-1 block text-sm font-medium text-gray-700">
              Nama Guru
            </label>

            <input v-model="form.nama_guru" type="text" placeholder="Masukkan nama guru"
              class="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500" />
          </div>

          <!-- Kode Guru -->
          <div>
            <label class="mb-1 block text-sm font-medium text-gray-700">
              Kode Guru
            </label>

            <input v-model="form.kode_guru" type="text" placeholder="Masukkan kode guru"
              class="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500" />
          </div>

          <!-- Hari -->
          <div>
            <label class="mb-1 block text-sm font-medium text-gray-700">
              Hari Mengajar
            </label>

            <select v-model.number="form.hari_id"
              class="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500">
              <option :value="0" disabled>
                Pilih hari
              </option>

              <option v-for="day in days" :key="day.id" :value="day.id">
                {{ day.nama }}
              </option>
            </select>
          </div>

        </div>

        <p v-if="formError" class="mt-3 text-sm text-red-600">
          {{ formError }}
        </p>

        <div class="mt-4 flex justify-end">
          <button type="button" :disabled="isSaving"
            class="inline-flex items-center gap-2 rounded-lg bg-green-600 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
            @click="saveJadwal">
            <Icon :name="isSaving ? 'lucide-loader-2' : 'lucide-save'" class="h-4 w-4"
              :class="isSaving ? 'animate-spin' : ''" />

            {{ isSaving ? 'Menyimpan...' : 'Simpan' }}
          </button>
        </div>
      </div>

      <!-- TABEL JADWAL GURU -->
      <div class="glass-card overflow-hidden rounded-lg border shadow-sm">

        <!-- TOOLBAR -->
        <div class="flex flex-wrap items-center justify-between gap-3 border-b bg-gray-50 px-4 py-3">
          <div class="flex items-center gap-2">
            <label class="text-sm text-gray-600">
              Tampilkan
            </label>

            <select v-model.number="itemsPerPage"
              class="rounded-lg border border-gray-300 px-3 py-1.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500">
              <option :value="5">5</option>
              <option :value="10">10</option>
              <option :value="20">20</option>
              <option :value="50">50</option>
            </select>

            <span class="text-sm text-gray-600">
              data
            </span>
          </div>

          <div class="flex flex-wrap items-center gap-3">

            <!-- Total Data -->
            <div class="text-sm text-gray-600">
              Total:
              <span class="font-semibold">
                {{ filteredRows.length }}
              </span>
              data
            </div>

            <!-- Pencarian -->
            <input v-model="searchQuery" type="search" placeholder="Cari nama atau kode guru..."
              class="w-56 rounded-lg border border-gray-300 px-3 py-1.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500" />

            <!-- FILTER HARI -->
            <select v-model="selectedHariFilter"
              class="rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500">
              <option value="">Semua Hari</option>

              <option v-for="day in days" :key="day.id" :value="day.nama">
                {{ day.nama }}
              </option>
            </select>

            <!-- INPUT FILE IMPORT -->
            <input ref="fileInput" type="file" accept=".xlsx,.xls" class="hidden" @change="handleImport" />

            <!-- OPSI REPLACE -->
            <label class="flex items-center gap-2 text-sm text-gray-600">
              <input v-model="replaceExisting" type="checkbox" class="rounded border-gray-300" />
              Ganti data lama
            </label>

            <!-- TOMBOL IMPORT -->
            <button type="button" :disabled="isImporting"
              class="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
              @click="triggerImport">
              <Icon :name="isImporting ? 'lucide-loader-2' : 'lucide-upload'" class="h-4 w-4"
                :class="isImporting ? 'animate-spin' : ''" />

              {{ isImporting ? 'Mengimport...' : 'Import Excel' }}
            </button>

            <!-- TOMBOL TAMBAH -->
            <button type="button"
              class="inline-flex items-center gap-2 rounded-lg bg-primary-dark px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-secondary-dark"
              @click="startTambah">
              <Icon name="lucide-plus" class="h-4 w-4" />
              Tambah
            </button>

          </div>
        </div>

        <!-- TABEL -->
        <div class="overflow-x-auto">
          <table class="w-full">
            <thead class="bg-gray-300">
              <tr>
                <th class="w-16 px-4 py-3 text-center text-xs font-semibold">
                  No
                </th>

                <th class="px-4 py-3 text-left text-xs font-semibold">
                  Nama Guru
                </th>

                <th class="px-4 py-3 text-left text-xs font-semibold">
                  Kode Guru
                </th>

                <th class="px-4 py-3 text-left text-xs font-semibold">
                  Hari
                </th>

                <th class="w-28 px-4 py-3 text-center text-xs font-semibold">
                  Aksi
                </th>
              </tr>
            </thead>

            <tbody class="divide-y divide-gray-200 bg-white">

              <tr v-for="(row, index) in paginatedRows" :key="row.id" class="transition-colors hover:bg-gray-50">
                <td class="px-4 py-4 text-center text-sm">
                  {{ (currentPage - 1) * itemsPerPage + index + 1 }}
                </td>

                <td class="px-4 py-4 text-sm">
                  {{ row.nama_guru }}
                </td>

                <td class="px-4 py-4 text-sm">
                  {{ row.kode_guru }}
                </td>

                <td class="px-4 py-4 text-sm">
                  <span
                    class="inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-700">
                    {{ row.hari?.hari ?? getHariName(row.hari_id) }}
                  </span>
                </td>

                <td class="px-4 py-4 text-center text-sm">
                  <div class="flex justify-center gap-2">

                    <!-- EDIT -->
                    <button type="button" title="Edit"
                      class="rounded-lg bg-blue-500 p-2 text-white transition-colors hover:bg-blue-600"
                      @click="editRow(row)">
                      <Icon name="lucide-pencil" class="h-4 w-4" />
                    </button>

                    <!-- DELETE -->
                    <button type="button" title="Hapus" :disabled="deletingId === row.id"
                      class="rounded-lg bg-red-500 p-2 text-white transition-colors hover:bg-red-600 disabled:opacity-50"
                      @click="deleteRow(row)">
                      <Icon :name="deletingId === row.id ? 'lucide-loader-2' : 'lucide-trash-2'" class="h-4 w-4"
                        :class="deletingId === row.id ? 'animate-spin' : ''" />
                    </button>

                  </div>
                </td>
              </tr>

              <!-- EMPTY STATE -->
              <tr v-if="paginatedRows.length === 0">
                <td colspan="5" class="px-4 py-10 text-center text-gray-500">
                  <template v-if="isLoading">
                    Memuat data jadwal guru...
                  </template>

                  <template v-else>
                    Belum ada data. Klik
                    <span class="font-medium">Tambah</span>
                    atau
                    <span class="font-medium">Import Excel</span>
                    untuk menambahkan data.
                  </template>
                </td>
              </tr>

            </tbody>
          </table>
        </div>

        <!-- PAGINATION -->
        <div v-if="totalPages > 1" class="flex items-center justify-between border-t bg-gray-50 px-4 py-3">
          <p class="text-sm text-gray-600">
            Halaman {{ currentPage }} dari {{ totalPages }}
          </p>

          <div class="flex gap-2">
            <button type="button"
              class="rounded-lg border border-gray-300 px-3 py-1.5 text-sm hover:bg-gray-100 disabled:opacity-50"
              :disabled="currentPage === 1" @click="currentPage--">
              Sebelumnya
            </button>

            <button type="button"
              class="rounded-lg border border-gray-300 px-3 py-1.5 text-sm hover:bg-gray-100 disabled:opacity-50"
              :disabled="currentPage === totalPages" @click="currentPage++">
              Berikutnya
            </button>
          </div>
        </div>

      </div>

      <!-- STATUS MESSAGE -->
      <p v-if="pageMessage" class="text-sm" :class="messageType === 'error' ? 'text-red-600' : 'text-green-600'">
        {{ pageMessage }}
      </p>

      <Footer />
    </div>

    <!-- MODAL EXPORT -->
    <ModalExport :visible="showModalExport" @close="showModalExport = false" />
  </div>
</template>

<script setup lang="ts">
import type {
  JadwalGuru,
  JadwalGuruPayload,
} from "~/types/main.type"

definePageMeta({
  middleware: "auth",
})

const {
  jadwalGuru,
  isLoading,
  isImporting,
  fetchJadwalGuru,
  createJadwalGuru,
  updateJadwalGuru,
  deleteJadwalGuru,
  importJadwalGuru,
} = useJadwalGuru()

const days = [
  { id: 1, nama: "Senin" },
  { id: 2, nama: "Selasa" },
  { id: 3, nama: "Rabu" },
  { id: 4, nama: "Kamis" },
  { id: 5, nama: "Jumat" },
  { id: 6, nama: "Sabtu" },
]

function getHariName(id: number): string {
  return days.find((day) => day.id === id)?.nama ?? "-"
}

const showModalExport = ref(false)

const mode = ref<"idle" | "tambah" | "edit">("idle")

const form = reactive<JadwalGuruPayload>({
  nama_guru: "",
  kode_guru: "",
  hari_id: 0,
})

const editingId = ref<number | null>(null)

const formError = ref("")
const isSaving = ref(false)
const deletingId = ref<number | null>(null)

const fileInput = ref<HTMLInputElement | null>(null)

const replaceExisting = ref(false)

const pageMessage = ref("")
const messageType = ref<"success" | "error">("success")

function showMessage(
  message: string,
  type: "success" | "error" = "success"
) {
  pageMessage.value = message
  messageType.value = type
}

const searchQuery = ref("")
const selectedHariFilter = ref("")

const filteredRows = computed(() => {
  const query = searchQuery.value.trim().toLowerCase()

  return jadwalGuru.value.filter((row) => {
    const nama = row.nama_guru.toLowerCase()
    const kode = row.kode_guru.toLowerCase()

    const hari = (
      row.hari?.hari ?? getHariName(row.hari_id)
    ).toLowerCase()

    const matchesHari =
      !selectedHariFilter.value ||
      hari === selectedHariFilter.value.toLowerCase()

    const matchesSearch =
      !query ||
      nama.includes(query) ||
      kode.includes(query) ||
      hari.includes(query)

    return matchesHari && matchesSearch
  })
})

const currentPage = ref(1)
const itemsPerPage = ref(10)

const totalPages = computed(() => {
  return Math.max(
    1,
    Math.ceil(filteredRows.value.length / itemsPerPage.value)
  )
})

const paginatedRows = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage.value

  return filteredRows.value.slice(
    start,
    start + itemsPerPage.value
  )
})

watch([searchQuery, selectedHariFilter, itemsPerPage], () => {
  currentPage.value = 1
})

watch(totalPages, (total) => {
  if (currentPage.value > total) {
    currentPage.value = total
  }
})

function getErrorMessage(error: unknown): string {
  const err = error as {
    data?: {
      message?: string
    }
    message?: string
  }

  return (
    err?.data?.message ??
    err?.message ??
    "Terjadi kesalahan. Silakan coba kembali."
  )
}

async function loadJadwal() {
  try {
    await fetchJadwalGuru()
  } catch (error) {
    console.error("Gagal memuat jadwal guru:", error)

    showMessage(
      getErrorMessage(error),
      "error"
    )
  }
}

function resetForm() {
  form.nama_guru = ""
  form.kode_guru = ""
  form.hari_id = 0

  editingId.value = null
  formError.value = ""
}

function startTambah() {
  resetForm()
  mode.value = "tambah"
}

function editRow(row: JadwalGuru) {
  resetForm()

  mode.value = "edit"
  editingId.value = row.id

  form.nama_guru = row.nama_guru
  form.kode_guru = row.kode_guru
  form.hari_id = row.hari_id
}

function cancelForm() {
  resetForm()
  mode.value = "idle"
}

function validateForm(): boolean {
  if (!form.nama_guru.trim()) {
    formError.value = "Nama guru wajib diisi."
    return false
  }

  if (!form.kode_guru.trim()) {
    formError.value = "Kode guru wajib diisi."
    return false
  }

  if (!form.hari_id) {
    formError.value = "Silakan pilih hari mengajar."
    return false
  }

  if (!days.some((day) => day.id === form.hari_id)) {
    formError.value = "Hari yang dipilih tidak valid."
    return false
  }

  return true
}

async function saveJadwal() {
  formError.value = ""

  if (!validateForm()) {
    return
  }

  const payload: JadwalGuruPayload = {
    nama_guru: form.nama_guru.trim(),
    kode_guru: form.kode_guru.trim(),
    hari_id: form.hari_id,
  }

  isSaving.value = true

  try {
    if (mode.value === "tambah") {
      await createJadwalGuru(payload)

      showMessage(
        "Jadwal guru berhasil ditambahkan."
      )
    } else if (
      mode.value === "edit" &&
      editingId.value !== null
    ) {
      await updateJadwalGuru(
        editingId.value,
        payload
      )

      showMessage(
        "Jadwal guru berhasil diperbarui."
      )
    } else {
      return
    }

    await fetchJadwalGuru()

    cancelForm()
    currentPage.value = 1

  } catch (error) {
    console.error("Gagal menyimpan jadwal:", error)

    formError.value = getErrorMessage(error)

  } finally {
    isSaving.value = false
  }
}

async function deleteRow(row: JadwalGuru) {
  const hari = row.hari?.hari ?? getHariName(row.hari_id)

  const confirmed = window.confirm(
    `Hapus jadwal ${row.nama_guru} untuk hari ${hari}?`
  )

  if (!confirmed) return

  deletingId.value = row.id

  try {
    await deleteJadwalGuru(row.id)

    if (editingId.value === row.id) {
      cancelForm()
    }

    await fetchJadwalGuru()

    showMessage(
      "Jadwal guru berhasil dihapus."
    )

  } catch (error) {
    console.error("Gagal menghapus jadwal:", error)

    showMessage(
      getErrorMessage(error),
      "error"
    )

  } finally {
    deletingId.value = null
  }
}

function triggerImport() {
  pageMessage.value = ""
  fileInput.value?.click()
}

async function handleImport(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]

  if (!file) return

  const allowedExtensions = [".xlsx", ".xls"]

  const extension = file.name
    .substring(file.name.lastIndexOf("."))
    .toLowerCase()

  if (!allowedExtensions.includes(extension)) {
    showMessage(
      "Format file tidak valid. Gunakan file .xlsx atau .xls.",
      "error"
    )

    input.value = ""
    return
  }

  if (replaceExisting.value) {
    const confirmed = window.confirm(
      "PERINGATAN: Semua jadwal guru lama akan dihapus sebelum data Excel dimasukkan. Apakah kamu yakin ingin melanjutkan?"
    )

    if (!confirmed) {
      input.value = ""
      return
    }
  }

  pageMessage.value = ""

  try {
    await importJadwalGuru(
      file,
      replaceExisting.value
    )

    await fetchJadwalGuru()

    currentPage.value = 1
    searchQuery.value = ""

    showMessage(
      `Berhasil mengimport data dari file "${file.name}". Tabel telah diperbarui.`
    )

  } catch (error) {
    console.error("Gagal import jadwal guru:", error)

    showMessage(
      getErrorMessage(error),
      "error"
    )

  } finally {
    input.value = ""
  }
}

onMounted(() => {
  loadJadwal()
})
</script>
