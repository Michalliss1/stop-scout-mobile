import { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Platform,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

import { container } from '../src/di/container';
import { useStore } from '../src/store/useStore';

export default function LoginScreen() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [registerMode, setRegisterMode] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!username.trim() || !password) {
      Alert.alert('Błąd', 'Podaj login i hasło.');
      return;
    }

    try {
      setLoading(true);

      const user = registerMode
        ? await container.registerUserUseCase.execute(username, password)
        : await container.loginUserUseCase.execute(username, password);

      useStore.getState().login(user.username);

      try {
        await useStore.getState().loadFavorites(container.stopRepository);
      } catch (error) {
        console.error('Błąd wczytywania ulubionych:', error);
      }
    } catch (error) {
      Alert.alert(
        'Błąd',
        error instanceof Error ? error.message : 'Operacja nie powiodła się.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.card}>
        <Text style={styles.title}>🚋 Stop Scout</Text>
        <Text style={styles.subtitle}>
          {registerMode ? 'Utwórz konto' : 'Zaloguj się'}
        </Text>

        <TextInput
          style={styles.input}
          placeholder="Login"
          value={username}
          onChangeText={setUsername}
          autoCapitalize="none"
          autoCorrect={false}
        />

        <TextInput
          style={styles.input}
          placeholder="Hasło"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        <TouchableOpacity
          style={styles.button}
          onPress={handleSubmit}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.buttonText}>
              {registerMode ? 'Zarejestruj się' : 'Zaloguj się'}
            </Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          disabled={loading}
          onPress={() => setRegisterMode(!registerMode)}
        >
          <Text style={styles.link}>
            {registerMode
              ? 'Masz konto? Zaloguj się'
              : 'Nie masz konta? Zarejestruj się'}
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
    backgroundColor: '#F3F7FC',
  },
  card: {
    backgroundColor: '#FFFFFF',
    padding: 24,
    borderRadius: 18,
    elevation: 4,
  },
  title: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#2563EB',
    textAlign: 'center',
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 20,
    textAlign: 'center',
    marginBottom: 24,
    color: '#1F2937',
  },
  input: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 10,
    padding: 14,
    marginBottom: 14,
    fontSize: 16,
    color: '#111827',
  },
  button: {
    backgroundColor: '#2563EB',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  link: {
    textAlign: 'center',
    color: '#2563EB',
    marginTop: 20,
    fontSize: 14,
  },
});