"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";

export type SavedCheckout = {
  name: string;
  email: string;
  phone: string;
  house: string;
  street: string;
  city: string;
  state: string;
  zip: string;
  country: string;
  payment: "bank" | "cod";
};

export const DEFAULT_CHECKOUT: SavedCheckout = {
  name: "",
  email: "",
  phone: "",
  house: "",
  street: "",
  city: "",
  state: "",
  zip: "",
  country: "Malaysia",
  payment: "bank",
};

type CheckoutStore = {
  profile: SavedCheckout;
  hasSaved: boolean;
  update: (patch: Partial<SavedCheckout>) => void;
  saveAll: (data: SavedCheckout) => void;
  reset: () => void;
};

export const useCheckoutProfile = create<CheckoutStore>()(
  persist(
    (set) => ({
      profile: DEFAULT_CHECKOUT,
      hasSaved: false,
      update: (patch) =>
        set((s) => ({
          profile: { ...s.profile, ...patch },
          hasSaved: true,
        })),
      saveAll: (data) =>
        set({
          profile: data,
          hasSaved: true,
        }),
      reset: () =>
        set({
          profile: DEFAULT_CHECKOUT,
          hasSaved: false,
        }),
    }),
    { name: "dehqan-checkout-profile" },
  ),
);

export const COUNTRIES = [
  "Malaysia",
  "Singapore",
  "Brunei",
  "Indonesia",
  "Thailand",
  "United Arab Emirates",
  "Saudi Arabia",
  "Qatar",
  "Kuwait",
  "Oman",
  "Bahrain",
  "United Kingdom",
  "United States",
  "Australia",
  "Canada",
  "Other",
] as const;

export const MALAYSIA_STATES = [
  "Selangor",
  "Kuala Lumpur",
  "Kedah",
  "Johor",
  "Penang (Pulau Pinang)",
  "Perak",
  "Negeri Sembilan",
  "Melaka",
  "Pahang",
  "Terengganu",
  "Kelantan",
  "Perlis",
  "Sabah",
  "Sarawak",
  "Putrajaya",
  "Labuan",
] as const;

export const MALAYSIA_CITIES: Record<string, string[]> = {
  Selangor: [
    "Shah Alam", "Petaling Jaya", "Subang Jaya", "Klang", "Kajang", "Puchong",
    "Ampang", "Cyberjaya", "Bangi", "Rawang", "Sepang", "Seri Kembangan",
    "Cheras", "Sungai Buloh", "Banting", "Kuala Selangor", "Gombak",
  ],
  "Kuala Lumpur": [
    "Kuala Lumpur", "Cheras", "Kepong", "Setapak", "Wangsa Maju", "Mont Kiara",
    "Bangsar", "Bukit Jalil", "Sri Petaling", "Sentul", "Titiwangsa",
    "Brickfields", "Damansara", "Segambut",
  ],
  Kedah: [
    "Alor Setar", "Sungai Petani", "Kulim", "Langkawi", "Jitra",
    "Changlun", "Baling", "Gurun", "Pendang", "Yan", "Kuala Kedah",
  ],
  Johor: [
    "Johor Bahru", "Iskandar Puteri", "Pasir Gudang", "Skudai", "Kulai",
    "Batu Pahat", "Kluang", "Muar", "Segamat", "Kota Tinggi", "Pontian", "Mersing",
  ],
  "Penang (Pulau Pinang)": [
    "George Town", "Bayan Lepas", "Butterworth", "Bukit Mertajam", "Jelutong",
    "Tanjung Bungah", "Gelugor", "Nibong Tebal", "Kepala Batas", "Balik Pulau",
  ],
  Perak: [
    "Ipoh", "Taiping", "Teluk Intan", "Seri Manjung", "Sitiawan",
    "Lumut", "Kampar", "Kuala Kangsar", "Batu Gajah", "Tanjung Malim",
  ],
  "Negeri Sembilan": [
    "Seremban", "Nilai", "Port Dickson", "Senawang", "Bahau",
    "Tampin", "Kuala Pilah", "Rembau",
  ],
  Melaka: [
    "Melaka City", "Ayer Keroh", "Alor Gajah", "Jasin", "Bukit Baru", "Klebang",
  ],
  Pahang: [
    "Kuantan", "Temerloh", "Bentong", "Cameron Highlands", "Genting Highlands",
    "Raub", "Pekan", "Mentakab", "Jerantut",
  ],
  Terengganu: [
    "Kuala Terengganu", "Kemaman", "Dungun", "Besut", "Marang", "Chukai",
  ],
  Kelantan: [
    "Kota Bharu", "Pasir Mas", "Tanah Merah", "Machang", "Gua Musang",
    "Kuala Krai", "Tumpat", "Bachok",
  ],
  Perlis: ["Kangar", "Arau", "Padang Besar", "Kuala Perlis"],
  Sabah: [
    "Kota Kinabalu", "Sandakan", "Tawau", "Lahad Datu", "Keningau",
    "Semporna", "Penampang", "Putatan", "Kudat", "Ranau",
  ],
  Sarawak: [
    "Kuching", "Miri", "Sibu", "Bintulu", "Kota Samarahan",
    "Sri Aman", "Kapit", "Limbang", "Sarikei",
  ],
  Putrajaya: ["Putrajaya"],
  Labuan: ["Labuan", "Victoria"],
};

