import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Colors } from '../styles/colors';

// Simple placeholder screen component
const createPlaceholderScreen = (title, description) => {
  return ({ navigation }) => (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.description}>{description}</Text>
      <TouchableOpacity 
        style={styles.button}
        onPress={() => navigation.goBack()}
      >
        <Text style={styles.buttonText}>Voltar</Text>
      </TouchableOpacity>
    </View>
  );
};

// Export placeholder screens
export const AdicionarCliente = createPlaceholderScreen(
  'Adicionar Cliente',
  'Tela para adicionar novos clientes ao sistema.'
);

export const ListaClientes = createPlaceholderScreen(
  'Lista de Clientes',
  'Visualizar e gerenciar todos os clientes cadastrados.'
);


export const PedidosRealizados = createPlaceholderScreen(
  'Pedidos Realizados',
  'Histórico de todos os pedidos realizados.'
);

export const ProdutosScreen = createPlaceholderScreen(
  'Produtos',
  'Gerenciar catálogo de produtos disponíveis.'
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    padding: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: Colors.primary,
    marginBottom: 10,
    textAlign: 'center',
  },
  description: {
    fontSize: 16,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: 30,
    paddingHorizontal: 20,
    lineHeight: 24,
  },
  button: {
    backgroundColor: Colors.primary,
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 8,
  },
  buttonText: {
    color: Colors.textWhite,
    fontSize: 16,
    fontWeight: 'bold',
  },
});