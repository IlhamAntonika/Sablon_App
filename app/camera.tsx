// Modul 5 — Device Access: Camera (expo-camera)
// Alur: useCameraPermissions() → loading (null) / belum granted (minta izin) / granted (render <CameraView>) + toggle kamera depan-belakang.
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import Btn from '@/components/Btn';
import { C, s } from '@/utils/theme';

export default function CameraScreen() {
  const router = useRouter();
  const [permission, requestPermission] = useCameraPermissions();
  // State untuk berpindah antara kamera depan (front) dan belakang (back).
  const [facing, setFacing] = useState<'front' | 'back'>('back');

  // Kondisi 1: permission masih loading → null.
  if (!permission) {
    return (
      <View style={[s.screen, { justifyContent: 'center', alignItems: 'center', backgroundColor: C.bg }]}>
        <ActivityIndicator size="large" color="#fff" />
      </View>
    );
  }

  // Kondisi 2: akses belum diberikan → tampilkan tombol minta izin.
  if (!permission.granted) {
    return (
      <View style={[s.screen, s.pad, { justifyContent: 'center' }]}>
        <Text style={s.h1}>Izin Kamera</Text>
        <Text style={[s.sub, { marginVertical: 12 }]}>
          Kami membutuhkan akses kamera untuk memotret referensi desain kaosmu.
        </Text>
        <Btn title="Berikan Izin" onPress={requestPermission} />
        <Btn title="Kembali" ghost onPress={() => router.back()} />
      </View>
    );
  }

  // Kondisi 3: izin granted → render kamera. CameraView butuh ukuran (flex: 1) agar preview terlihat.
  return (
    <View style={s.screen}>
      <CameraView style={{ flex: 1 }} facing={facing} />
      <View style={[s.pad, { gap: 10, paddingTop: 12 }]}>
        <Btn
          title={facing === 'back' ? 'Ganti ke Kamera Depan' : 'Ganti ke Kamera Belakang'}
          onPress={() => setFacing((f) => (f === 'back' ? 'front' : 'back'))}
        />
        <Btn title="Kembali" ghost onPress={() => router.back()} />
      </View>
    </View>
  );
}
