import type { Attendance, UserCount } from "~/types/main.type";

export const useAttendance = () => {
  const { getToken } = UseStorage()
  const attendance = ref<Attendance[]>([]);

  const apiUrl = useRuntimeConfig().public.apiBase;

  const fetchAttendance = async (tanggal: string) => {
    const token = await getToken()
    try {
      const res = await $fetch<Attendance[]>(`${apiUrl}/api/v1/absen/cek/${tanggal}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          "authorization": `Bearer ${token}`
        },
      });

      attendance.value = res;
    } catch (error) {
      attendance.value = []
      console.error("Error fetching attendance:", error);
    }
  };

const exportAttendance = async (from: string, to: string) => {
    try {
        const token = await getToken();
        
        const response = await fetch(`${apiUrl}/api/v1/admin/export-absensi?from=${from}&to=${to}`, {
            method: "GET",
            headers: {
                "authorization": `Bearer ${token}`,
                "accept": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                "content-type": "aplication/json"
            }
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `absensi-${from}-to-${to}.xlsx`;
        document.body.appendChild(a); 
        a.click();
        document.body.removeChild(a); 
        window.URL.revokeObjectURL(url);
        
    } catch (error) {
        console.error("Gagal export data:", error);
        alert('Gagal mengunduh file. Silakan coba lagi.');
    }
};

const exportRecapBulanan = async (bulan?: string, tahun?: string) => {
    try {
        const token = await getToken();
        
        let endpoint = `${apiUrl}/api/v1/admin/export-recap-bulanan`;
        if (bulan && tahun) {
            endpoint += `?bulan=${bulan}&tahun=${tahun}`;
        }
        
        const response = await fetch(endpoint, {
            method: "GET",
            headers: {
                "authorization": `Bearer ${token}`,
                "accept": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                "content-type": "application/json"
            }
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        const filenameParams = bulan && tahun ? `-${tahun}-${bulan}` : '-bulan-ini';
        a.download = `recap-bulanan${filenameParams}.xlsx`;
        document.body.appendChild(a); 
        a.click();
        document.body.removeChild(a); 
        window.URL.revokeObjectURL(url);
        
    } catch (error) {
        console.error("Gagal export data:", error);
        alert('Gagal mengunduh file recap. Silakan coba lagi.');
    }
};

const exportRecapMingguan = async (
    startDate: string,
    endDate: string
) => {
    try {
        const token = await getToken();

        if (!startDate || !endDate || endDate < startDate) {
            throw new Error("Rentang tanggal tidak valid.");
        }

        const params = new URLSearchParams({
            type: "weekly",
            start_date: startDate,
            end_date: endDate
        });

        const endpoint =
            `${apiUrl}/api/v1/admin/export-kehadiran-guru?${params.toString()}`;

        console.log("Export periode mingguan:", {
            start_date: startDate,
            end_date: endDate
        });

        const response = await fetch(endpoint, {
            method: "GET",
            headers: {
                Authorization: `Bearer ${token}`,
                Accept: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            }
        });

        if (!response.ok) {
            const errorData = await response.text();

            console.error("Backend error:", errorData);

            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);

        const a = document.createElement("a");
        a.href = url;
        a.download = `recap-mingguan-${startDate}-${endDate}.xlsx`;

        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);

        window.URL.revokeObjectURL(url);

    } catch (error) {
        console.error("Gagal export data:", error);
        alert("Gagal mengunduh file recap mingguan. Silakan coba lagi.");
        throw error;
    }
};


const CountAllUser = async () => {
  const token = await getToken()

    try {
        const res = await $fetch<UserCount>(`${apiUrl}/api/v1/admin/count-user`, {
          method: "GET",
          headers: {
            "authorization": `Bearer ${token}`,
            "Content-Type": "application/json",
          }
        })

        return res
    } catch (error) {
        console.error("Error fetching user count:", error);
        return null
    }
}

  const updateAttendance = async (id: number, data: any) => {
    const token = await getToken();
    try {
      const res = await $fetch(`${apiUrl}/api/v1/admin/absensi/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "authorization": `Bearer ${token}`
        },
        body: data,
      });
      return res;
    } catch (error) {
      console.error("Error updating attendance:", error);
      throw error;
    }
  };

  const deleteAttendance = async (id: number) => {
    const token = await getToken();
    try {
      const res = await $fetch(`${apiUrl}/api/v1/admin/absensi/${id}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          "authorization": `Bearer ${token}`
        },
      });
      return res;
    } catch (error) {
      console.error("Error deleting attendance:", error);
      throw error;
    }
  };

  return {
    attendance,
    fetchAttendance,
    exportAttendance,
    exportRecapBulanan,
    exportRecapMingguan,
    CountAllUser,
    updateAttendance,
    deleteAttendance
  };
};  
