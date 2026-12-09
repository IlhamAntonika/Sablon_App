// Modul 5 — Device Access: Document Picker (expo-document-picker)
// Alur: tekan "Choose from File" → getDocumentAsync() → bedakan canceled vs success → baca dimensi via Image.getSize → onPicked(uri, w, h).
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
      // getDocumentAsync() → Promise<DocumentPickerResult> (union: SuccessResult | CanceledResult).
      // Document picker tidak butuh izin runtime (memakai UI bawaan sistem).
      const res = await DocumentPicker.getDocumentAsync({
        type: ['image/png', 'image/jpeg'],
        copyToCacheDirectory: true,
        multiple: false,
      });
      if (res.canceled) return; // user batal: tidak error
      // SuccessResult punya `assets` (array DocumentPickerAsset); single file → ambil index 0.
      const a = res.assets?.[0];
      if (!a?.uri) return setError('File tidak dapat dibaca. Coba pilih file lain.');
      const ok = /png|jpe?g/i.test(a.mimeType ?? a.name);
      if (!ok) return setError('Format tidak didukung. Gunakan PNG, JPG, atau JPEG.');
      // Document picker tidak menyediakan width/height, jadi dibaca lewat Image.getSize.
      Image.getSize(
        a.uri,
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
