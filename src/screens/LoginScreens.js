import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { Colors } from '../styles/colors'; // ajuste o caminho conforme seu projeto

export default function LoginScreen({ onLogin }) {
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handlePasswordChange = (value) => {
    const onlyNumbers = value.replace(/\D/g, '');
    if (onlyNumbers.length <= 6) setPassword(onlyNumbers);
  };

  const handleSubmit = () => {
    if (password.length !== 6) {
      alert('A senha deve conter exatamente 6 dígitos');
      return;
    }
    setLoading(true);
    setTimeout(() => {
      if (password === '123456') {
        alert('Login realizado com sucesso!');
        onLogin && onLogin();
      } else {
        alert('Senha incorreta');
      }
      setLoading(false);
    }, 1000);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Sicapo Master</Text>
      <Text style={styles.subtitle}>Sistema de Gestão Comercial</Text>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Acesso Seguro</Text>
        <Text style={styles.label}>Senha de Acesso</Text>
        <TextInput
          style={styles.input}
          value={password}
          onChangeText={handlePasswordChange}
          placeholder="••••••"
          keyboardType="numeric"
          maxLength={6}
          secureTextEntry
        />
        <Text style={styles.digits}>{password.length}/6 dígitos</Text>
        <TouchableOpacity
          style={[styles.button, (loading || password.length !== 6) && styles.buttonDisabled]}
          onPress={handleSubmit}
          disabled={loading || password.length !== 6}
        >
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Entrar</Text>}
        </TouchableOpacity>
        <Text style={styles.footer}>Sistema protegido por senha de 6 dígitos</Text>
      </View>
      <Text style={styles.copyright}>© 2025 Sicapo Master</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center', padding: 16 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 4, color: Colors.primary },
  subtitle: { fontSize: 14, color: Colors.textSecondary, marginBottom: 16 },
  card: { backgroundColor: Colors.cardBackground, borderRadius: 12, padding: 24, width: '100%', maxWidth: 350, elevation: 3 },
  cardTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 16, color: Colors.primary },
  label: { fontSize: 14, color: Colors.textPrimary, marginBottom: 8 },
  input: { backgroundColor: Colors.inputBackground, borderColor: Colors.inputBorder, borderWidth: 1, borderRadius: 8, padding: 12, fontSize: 20, textAlign: 'center', marginBottom: 8 },
  digits: { fontSize: 12, color: Colors.textSecondary, textAlign: 'center', marginBottom: 16 },
  button: { backgroundColor: Colors.primary, borderRadius: 8, padding: 14, alignItems: 'center', marginBottom: 8 },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  footer: { fontSize: 12, color: Colors.textSecondary, textAlign: 'center', marginTop: 8 },
  copyright: { fontSize: 12, color: Colors.textSecondary, textAlign: 'center', marginTop: 24 },
});