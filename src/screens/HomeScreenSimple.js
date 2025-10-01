import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import React from 'react';
import { Colors } from '../styles/colors';

export default function HomeScreen({ navigation, onLogout }) {
  return (
    <View style={styles.container}>
      <Text style={styles.header}>Sicapo Master</Text>
      <Text style={styles.subtitle}>Sistema de Gestão Comercial</Text>

      <TouchableOpacity
        onPress={() => navigation.navigate('Pedidos')}
        style={styles.card}
      >
        <Text style={styles.cardTitle}>📋 Cadastrar Novo Pedido</Text>
        <Text style={styles.cardDescription}>Criar pedidos para seus clientes</Text>
      </TouchableOpacity>

      <TouchableOpacity
        onPress={() => navigation.navigate('PedidosRealizados')}
        style={styles.card}
      >
        <Text style={styles.cardTitle}>📊 Pedidos Realizados</Text>
        <Text style={styles.cardDescription}>Visualizar histórico de pedidos</Text>
      </TouchableOpacity>

      <TouchableOpacity 
        onPress={() => navigation.navigate('AdicionarClientes')} 
        style={styles.card}
      >
        <Text style={styles.cardTitle}>👥 Adicionar Clientes</Text>
        <Text style={styles.cardDescription}>Cadastrar novos clientes</Text>
      </TouchableOpacity>
      
      <TouchableOpacity 
        onPress={() => navigation.navigate('ListaClientes')} 
        style={styles.card}
      >
        <Text style={styles.cardTitle}>👥 Clientes</Text>
        <Text style={styles.cardDescription}>Gerenciar lista de clientes</Text>
      </TouchableOpacity>

      <TouchableOpacity
        onPress={() => navigation.navigate('Produtos')}
        style={styles.card}
      >
        <Text style={styles.cardTitle}>📦 Produtos</Text>
        <Text style={styles.cardDescription}>Gerenciar catálogo de produtos</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.logoutButton}
        onPress={onLogout}
      >
        <Text style={styles.logoutText}>Sair</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    padding: 20,
    alignItems: 'center',
  },
  header: {
    fontSize: 32,
    color: Colors.primary,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: Colors.textSecondary,
    marginBottom: 30,
    textAlign: 'center',
  },
  card: {
    backgroundColor: Colors.cardBackground,
    padding: 20,
    borderRadius: 12,
    width: '100%',
    marginBottom: 15,
    alignItems: 'center',
    shadowColor: Colors.cardShadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    borderLeftWidth: 4,
    borderLeftColor: Colors.primary,
  },
  cardTitle: {
    color: Colors.textPrimary,
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  cardDescription: {
    color: Colors.textSecondary,
    fontSize: 14,
    textAlign: 'center',
  },
  logoutButton: {
    marginTop: 30,
    backgroundColor: Colors.secondary,
    padding: 16,
    borderRadius: 8,
    width: '100%',
    alignItems: 'center',
  },
  logoutText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
});