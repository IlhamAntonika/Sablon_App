// Modul 5 — Device Access: Location/GPS (expo-location)
// Alur: tekan "Ambil Lokasi" → minta permission → jika granted ambil koordinat → simpan ke state → render lat/long/accuracy.
import * as Location from 'expo-location';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Alert, ScrollView, Text, View } from 'react-native';
import Btn from '@/components/Btn';
import { s } from '@/utils/theme';

export default function LocationScreen() {
  const router = useRouter();
  // State untuk menyimpan lokasi. Nilai awal null (belum ada data), baru terisi setelah izin diberikan & lokasi diambil.
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [loading, setLoading] = useState(false);

  const getLocation = async () => {
    setLoading(true);
    try {
      // requestForegroundPermissionsAsync() → Promise<LocationPermissionResponse>; pakai object destructuring untuk ambil `status`.
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Izin ditolak', 'Aktifkan izin lokasi di pengaturan perangkat untuk melihat posisi Anda.');
        return;
      }
      // getCurrentPositionAsync() → Promise<LocationObject>; objeknya berisi coords (latitude, longitude, accuracy).
      const loc = await Location.getCurrentPositionAsync({});
      setLocation(loc);
    } catch {
      Alert.alert('Gagal', 'Tidak dapat mengambil lokasi. Pastikan GPS/Lokasi aktif lalu coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={s.screen} contentContainerStyle={s.pad}>
      <Text style={s.h1}>Deteksi Lokasi</Text>
      <Text style={[s.sub, { marginBottom: 16 }]}>
        Ambil koordinat GPS perangkat untuk melengkapi alamat pengiriman sablon.
      </Text>

      <Btn title={loading ? 'Mengambil lokasi...' : 'Ambil Lokasi'} onPress={getLocation} disabled={loading} />

      {/* Conditional rendering: info lokasi hanya dirender saat `location` sudah terisi (tidak null). */}
      {location && (
        <View style={[s.card, { marginTop: 16 }]}>
          <Text style={s.h2}>Hasil Lokasi</Text>
          <Text style={s.txt}>Latitude: {location.coords.latitude}</Text>
          <Text style={s.txt}>Longitude: {location.coords.longitude}</Text>
          <Text style={s.txt}>Accuracy: ±{location.coords.accuracy != null ? Math.round(location.coords.accuracy) : 0} m</Text>
        </View>
      )}

      <Btn title="Kembali" ghost onPress={() => router.back()} />
    </ScrollView>
  );
}
