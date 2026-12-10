// Document Picker — Device Access Modul 5
import * as DocumentPicker from 'expo-document-picker';
import React, { useState } from 'react';
import { Image, Text, View } from 'react-native';
import { s } from '../utils/theme';
import Btn from './Btn';

export default function DesignUploader({ uri, onPicked }: {
  uri: string | null; onPicked: (uri: string, w: number, h: number) => void;
}) {
  const [error, setError] = useState('');
  const pick = async () => {
    setError('');
    try {
      // 1) buka file picker sistem
      const res = await DocumentPicker.getDocumentAsync({
        type: ['image/png', 'image/jpeg'],
        copyToCacheDirectory: true,
        multiple: false,
      });
      // 2) batal?
      if (res.canceled) return;
      // 3) ambil file terpilih
      const a = res.assets?.[0];
      if (!a?.uri) return setError('File tidak dapat dibaca. Coba pilih file lain.');
      const ok = /png|jpe?g/i.test(a.mimeType ?? a.name);
      if (!ok) return setError('Format tidak didukung. Gunakan PNG, JPG, atau JPEG.');
      // 4) baca dimensi gambar
      Image.getSize(
        a.uri,
        // 5) kirim ke parent
        (w, h) => onPicked(a.uri, w, h),
        () => setError('Ukuran gambar tidak terbaca. Coba file lain.'),
      );
    } catch {
      setError('Gagal membuka file picker. Coba lagi.');
    }
  };
  return (
    <View>
      <Btn title="Choose from File" onPress={pick} />
      {!!error && <Text style={s.err}>{error}</Text>}
      {uri && (
        <View style={[s.card, { marginTop: 16, alignItems: 'center' }]}>
          <Image source={{ uri }} style={{ width: 160, height: 160 }} resizeMode="contain" />
          <Text style={[s.sub, { marginTop: 8 }]}>Thumbnail design</Text>
        </View>
      )}
    </View>
  );
}
