// React Native (Expo) client.
// Setup:  npx create-expo-app darija-mobile && cd darija-mobile
//         npx expo install expo-speech
//         replace App.js with this file, then: npx expo start
import React, { useState } from 'react';
import { SafeAreaView, Text, TextInput, TouchableOpacity, View, ActivityIndicator, StyleSheet, ScrollView } from 'react-native';
import * as Speech from 'expo-speech';

// Android emulator → 10.0.2.2 ; physical phone → your computer's LAN IP
const API_URL = 'http://10.0.2.2:8080/api/translate';
const USER = 'admin';
const PASS = 'changeme';

const toBase64 = (s) => (typeof btoa === 'function' ? btoa(s) : Buffer.from(s).toString('base64'));

export default function App() {
  const [text, setText] = useState('');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const translate = async () => {
    if (!text.trim()) return;
    setLoading(true); setError('');
    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Basic ' + toBase64(`${USER}:${PASS}`) },
        body: JSON.stringify({ text, source: 'auto' })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
      setResult(data.translation);
    } catch (e) { setError(e.message); } finally { setLoading(false); }
  };

  const speak = () => result && Speech.speak(result, { language: 'ar' });

  return (
    <SafeAreaView style={s.container}>
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <Text style={s.title}>🇲🇦 Darija Translator</Text>
        <TextInput style={s.input} multiline placeholder="Texte à traduire…" value={text} onChangeText={setText} />
        <View style={s.row}>
          <TouchableOpacity style={s.btn} onPress={translate}><Text style={s.btnText}>Traduire</Text></TouchableOpacity>
          <TouchableOpacity style={[s.btn, s.btn2]} onPress={speak}><Text style={s.btnText}>🔊 Écouter</Text></TouchableOpacity>
        </View>
        {loading && <ActivityIndicator style={{ marginTop: 16 }} />}
        {!!error && <Text style={s.error}>{error}</Text>}
        {!!result && <Text style={s.output}>{result}</Text>}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', paddingTop: 30 },
  title: { fontSize: 22, fontWeight: '700', marginBottom: 12 },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 10, minHeight: 100, textAlignVertical: 'top' },
  row: { flexDirection: 'row', gap: 8, marginTop: 12 },
  btn: { backgroundColor: '#c1272d', padding: 12, borderRadius: 8, flex: 1, alignItems: 'center' },
  btn2: { backgroundColor: '#006233' },
  btnText: { color: '#fff', fontWeight: '600' },
  output: { marginTop: 16, fontSize: 22, textAlign: 'right', writingDirection: 'rtl', backgroundColor: '#f4f6f8', padding: 12, borderRadius: 8 },
  error: { color: '#b00020', marginTop: 12 }
});
