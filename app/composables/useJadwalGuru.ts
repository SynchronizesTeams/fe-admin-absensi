
import type {
  JadwalGuru,
  JadwalGuruPayload,
} from "~/types/main.type"

export const useJadwalGuru = () => {
  const { getToken } = UseStorage()
  const apiUrl = useRuntimeConfig().public.apiBase

  const jadwalGuru = ref<JadwalGuru[]>([])
  const isLoading = ref(false)
  const isImporting = ref(false)

  const getHeaders = async () => {
    const token = await getToken()

    return {
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
    }
  }

  const fetchJadwalGuru = async (): Promise<JadwalGuru[]> => {
    isLoading.value = true

    try {
      const headers = await getHeaders()

      const response = await $fetch<
        JadwalGuru[] | { data: JadwalGuru[] }
      >(`${apiUrl}/api/v1/admin/jadwal-guru`, {
        method: "GET",
        headers,
      })

      const result = Array.isArray(response)
        ? response
        : response?.data

      jadwalGuru.value = Array.isArray(result)
        ? result
        : []

      return jadwalGuru.value
    } catch (error) {
      console.error("Error fetching jadwal guru:", error)
      throw error
    } finally {
      isLoading.value = false
    }
  }

  const createJadwalGuru = async (
    data: JadwalGuruPayload
  ) => {
    const headers = await getHeaders()

    try {
      return await $fetch(
        `${apiUrl}/api/v1/admin/jadwal-guru`,
        {
          method: "POST",
          headers,
          body: data,
        }
      )
    } catch (error) {
      console.error("Error creating jadwal guru:", error)
      throw error
    }
  }

  const updateJadwalGuru = async (
    id: number,
    data: JadwalGuruPayload
  ) => {
    const headers = await getHeaders()

    try {
      return await $fetch(
        `${apiUrl}/api/v1/admin/jadwal-guru/${id}`,
        {
          method: "PUT",
          headers,
          body: data,
        }
      )
    } catch (error) {
      console.error("Error updating jadwal guru:", error)
      throw error
    }
  }

  const deleteJadwalGuru = async (id: number) => {
    const headers = await getHeaders()

    try {
      return await $fetch(
        `${apiUrl}/api/v1/admin/jadwal-guru/${id}`,
        {
          method: "DELETE",
          headers,
        }
      )
    } catch (error) {
      console.error("Error deleting jadwal guru:", error)
      throw error
    }
  }

  const importJadwalGuru = async (
    file: File,
    replace: boolean = false
  ) => {
    const headers = await getHeaders()

    const formData = new FormData()
    formData.append("file", file)
    formData.append("replace", replace ? "1" : "0")

    isImporting.value = true

    try {
      return await $fetch(
        `${apiUrl}/api/v1/admin/jadwal-guru/import`,
        {
          method: "POST",
          headers,
          body: formData,
        }
      )
    } catch (error) {
      console.error("Error importing jadwal guru:", error)
      throw error
    } finally {
      isImporting.value = false
    }
  }

  return {
    jadwalGuru,
    isLoading,
    isImporting,

    fetchJadwalGuru,
    createJadwalGuru,
    updateJadwalGuru,
    deleteJadwalGuru,
    importJadwalGuru,
  }
}
