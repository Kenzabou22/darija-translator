
import React, { useState } from 'react';
import {
  SafeAreaView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ActivityIndicator,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import * as Speech from 'expo-speech';
import { setAudioModeAsync } from 'expo-audio';

const API_URL = 'http://192.168.11.210:8080/api/translate';
const USER = 'admin';
const PASS = 'changeme';

export default function HomeScreen() {
  const [text, setText] = useState('');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const translate = async () => {
    if (!text.trim()) {
      setError('Veuillez saisir un texte à traduire.');
      return;
    }

    setLoading(true);
    setError('');
    setResult('');

    try {
      const credentials = btoa(`${USER}:${PASS}`);

      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Basic ${credentials}`,
        },
        body: JSON.stringify({
          text: text,
          source: 'auto',
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || `Erreur HTTP ${response.status}`);
      }

      if (!data.translation) {
        throw new Error('Aucune traduction reçue du serveur.');
      }

      setResult(data.translation);
    } catch (e: unknown) {
      setError(
        e instanceof Error ? e.message : 'Une erreur est survenue.'
      );
    } finally {
      setLoading(false);
    }
  };

const speak = async () => {
  try {
    await setAudioModeAsync({
      playsInSilentMode: true,
      interruptionMode: 'doNotMix',
      shouldRouteThroughEarpiece: false,
    });

    await Speech.stop();

   Speech.speak(result, {
  language: 'ar-001',
  voice: 'com.apple.voice.super-compact.ar-001.Maged',
  volume: 1.0,
  rate: 0.85,
      onStart: () => console.log('Audio démarré'),
      onDone: () => console.log('Audio terminé'),
      onError: (error) => {
        console.log('Erreur audio :', error);
        Alert.alert('Erreur audio', error.message);
      },
    });
  } catch (e) {
    console.log('Erreur audio :', e);
    Alert.alert('Erreur', 'Impossible de démarrer la lecture audio.');
  }
};
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>🇲🇦 Darija Translator</Text>

        <Text style={styles.subtitle}>
          Traduisez vos textes en darija marocaine
        </Text>

        <TextInput
          style={styles.input}
          multiline
          placeholder="Écris ton texte ici..."
          value={text}
          onChangeText={setText}
        />

        <TouchableOpacity
          style={styles.translateButton}
          onPress={translate}
          disabled={loading}
        >
          <Text style={styles.buttonText}>Traduire</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.speakButton}
          onPress={speak}
        >
          <Text style={styles.buttonText}>🔊 Tester le son</Text>
        </TouchableOpacity>

        {loading && (
          <ActivityIndicator
            size="large"
            color="#006233"
            style={styles.loader}
          />
        )}

        {!!error && <Text style={styles.error}>{error}</Text>}

        {!!result && (
          <View style={styles.resultBox}>
            <Text style={styles.resultTitle}>Traduction :</Text>
            <Text style={styles.output}>{result}</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  content: {
    padding: 20,
    paddingTop: 35,
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#c1272d',
    textAlign: 'center',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 15,
    textAlign: 'center',
    marginBottom: 25,
    color: '#555',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 10,
    padding: 14,
    minHeight: 120,
    textAlignVertical: 'top',
    fontSize: 16,
  },
  translateButton: {
    backgroundColor: '#c1272d',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 15,
  },
  speakButton: {
    backgroundColor: '#006233',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  loader: {
    marginTop: 20,
  },
  resultBox: {
    marginTop: 25,
    padding: 15,
    backgroundColor: '#f4f6f8',
    borderRadius: 10,
  },
  resultTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  output: {
    fontSize: 22,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  error: {
    color: '#b00020',
    marginTop: 15,
    textAlign: 'center',
  },
});
