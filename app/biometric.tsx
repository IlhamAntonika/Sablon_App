// Modul 5 — Device Access tambahan: Biometric / Local Authentication (expo-local-authentication)
// Kriteria "library Device Access lainnya (selain location, camera, document-picker)".
import * as LocalAuthentication from 'expo-local-authentication';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import Btn from '@/components/Btn';
import { s } from '@/utils/theme';

// Label ramah untuk tiap jenis biometrik yang didukung perangkat.
const TYPE_LABEL: Record<LocalAuthentication.AuthenticationType, string> = {
  [LocalAuthentication.AuthenticationType.FINGERPRINT]: 'Sidik Jari',
  [LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION]: 'Face ID',
  [LocalAuthentication.AuthenticationType.IRIS]: 'Iris',
};

export default function BiometricScreen() {
  const router = useRouter();
  const [hasHardware, setHasHardware] = useState(false);
  const [enrolled, setEnrolled] = useState(false);
  const [types, setTypes] = useState<string[]>([]);
  const [result, setResult] = useState('');

  useEffect(() => {
    let active = true;
    (async () => {
      const [hw, enr, supported] = await Promise.all([
        LocalAuthentication.hasHardwareAsync(),
        LocalAuthentication.isEnrolledAsync(),
        LocalAuthentication.supportedAuthenticationTypesAsync(),
      ]);
      if (!active) return;
      setHasHardware(hw);
      setEnrolled(enr);
      setTypes(supported.map((t) => TYPE_LABEL[t] ?? String(t)));
      setResult('');
    })();
    return () => { active = false; };
  }, []);

  const authenticate = async () => {
    // authenticateAsync() menampilkan prompt OS. Resolve: { success: true } atau { success: false, error }.
    const res = await LocalAuthentication.authenticateAsync({
      promptMessage: 'Verifikasi identitas untuk mengamankan desainmu',
      cancelLabel: 'Batal',
      disableDeviceFallback: false,
    });
    setResult(res.success ? 'Autentikasi berhasil.' : 'Autentikasi gagal atau dibatalkan.');
  };

  return (
    <ScrollView style={s.screen} contentContainerStyle={s.pad}>
      <Text style={s.h1}>Keamanan Biometrik</Text>
      <Text style={[s.sub, { marginBottom: 16 }]}>
        Demo akses perangkat native lain menggunakan expo-local-authentication.
      </Text>

      <View style={s.card}>
        <Text style={s.txt}>Hardware biometrik: {hasHardware ? 'Tersedia' : 'Tidak tersedia'}</Text>
        <Text style={s.txt}>Biometrik terdaftar: {enrolled ? 'Ya' : 'Belum'}</Text>
        <Text style={s.txt}>Jenis didukung: {types.length ? types.join(', ') : '—'}</Text>
      </View>

      <Btn title="Verifikasi" onPress={authenticate} disabled={!hasHardware || !enrolled} />
      {!!result && <Text style={[s.txt, { marginTop: 12 }]}>{result}</Text>}

      <Btn title="Kembali" ghost onPress={() => router.back()} />
    </ScrollView>
  );
}
