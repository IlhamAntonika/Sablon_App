// Modul 5 — Device Access: Document Picker (expo-document-picker)
// Alur: tekan "Pilih Dokumen" → getDocumentAsync() → bedakan canceled vs success → simpan assets[0] → render name/size/mimeType/uri.
import * as DocumentPicker from 'expo-document-picker';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import Btn from '@/components/Btn';
import { s } from '@/utils/theme';

export default function DocumentScreen() {
  const router = useRouter();
  // State bertipe DocumentPickerAsset: menyimpan name, size, mimeType, dan uri dari file terpilih.
  const [document, setDocument] = useState<DocumentPicker.DocumentPickerAsset | null>(null);

  const pickDocument = async () => {
    // getDocumentAsync() → Promise<DocumentPickerResult> (union: SuccessResult | CanceledResult). Tidak butuh permission runtime.
    const result = await DocumentPicker.getDocumentAsync({ type: '*/*', copyToCacheDirectory: true });
    // CanceledResult punya `canceled: true`. Jika user batal, jangan ubah state sama sekali.
    if (!result.canceled) {
      // SuccessResult punya `assets` (array DocumentPickerAsset); default single file → ambil index 0.
      setDocument(result.assets[0]);
    }
  };

  const formatSize = (bytes?: number) => {
    if (bytes == null) return '—';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <ScrollView style={s.screen} contentContainerStyle={s.pad}>
      <Text style={s.h1}>Upload File Desain</Text>
      <Text style={[s.sub, { marginBottom: 16 }]}>
        Pilih file desain (PNG, JPG, PDF, SVG) langsung dari penyimpanan perangkat.
      </Text>

      <Btn title="Pilih Dokumen" onPress={pickDocument} />

      {document && (
        <View style={[s.card, { marginTop: 16 }]}>
          <Text style={s.h2}>Info File</Text>
          <Text style={s.txt}>Nama: {document.name}</Text>
          <Text style={s.txt}>Ukuran: {formatSize(document.size)}</Text>
          <Text style={s.txt}>Tipe (MIME): {document.mimeType ?? 'tidak diketahui'}</Text>
          <Text style={s.txt} numberOfLines={1}>URI: {document.uri}</Text>
        </View>
      )}

      <Btn title="Kembali" ghost onPress={() => router.back()} />
    </ScrollView>
  );
}
