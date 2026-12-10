export interface loginResponse {
  message: string;
  user: {
    user_id: string;
    name: string;
    no_induk: string;
    email: string;
    role: string;
    updated_at: string;
    created_at: string;
    id: number;
  };
  token: string;
}

export interface User {
  id: number;
  user_id: string;
  no_induk: string;
  name: string;
  email: string;
  no_telpon: string | null;
  role: string;
  created_at: string;
  updated_at: string;
}

export interface Attendance {
  id: number;
  user_id: string;
  tgl_masuk: string;
  tgl_pulang: string | null;
  jam_masuk: string | null;
  jam_pulang: string | null;
  keterangan_masuk: string;
  photo_masuk: string | null;
  keterangan_pulang: string;
  photo_keluar: string | null;
  keterangan: string | null;
  user: User;
}

export interface ApiError {
  data?: {
    message?: string;
  };
  message?: string;
}

export interface UserCount {
  total_users: number;
  per_role: Record<string, number>;
}

export interface Hari {
  id: number
  hari: string
}

export interface JadwalGuru {
  id: number
  nama_guru: string
  kode_guru: string
  hari_id: number
  hari: Hari
}

export interface JadwalGuruPayload {
  nama_guru: string
  kode_guru: string
  hari_id: number
}

export interface HariOption {
  id: number
  nama: string
}