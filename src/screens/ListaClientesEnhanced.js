import React, { useState, useEffect, useCallback } from 'react';
import { 
  View, 
  Text, 
  FlatList, 
  StyleSheet, 
  TouchableOpacity, 
  Alert,
  RefreshControl,
  TextInput,
  ActivityIndicator
} from 'react-native';
import { Colors, Spacing, Typography, BorderRadius, Shadows } from '../styles/colors';
import databaseService from '../services/DatabaseService';

export default function ListaClientes({ navigation }) {
  const [clientes, setClientes] = useState([]);
  const [clientesFiltrados, setClientesFiltrados] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchText, setSearchText] = useState('');

  const carregarClientes = async () => {
    try {
      const clientesData = await databaseService.getCustomers();
      setClientes(clientesData);
      setClientesFiltrados(clientesData);
    } catch (error) {
      console.error('Erro ao carregar clientes:', error);
      Alert.alert('Erro', 'Não foi possível carregar os clientes.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    carregarClientes();
  }, []);

  useEffect(() => {
    // Atualizar lista quando a tela recebe foco
    const unsubscribe = navigation.addListener('focus', () => {
      carregarClientes();
    });

    return unsubscribe;
  }, [navigation]);

  const filtrarClientes = useCallback((texto) => {
    setSearchText(texto);
    
    if (!texto.trim()) {
      setClientesFiltrados(clientes);
      return;
    }

    const filtrados = clientes.filter((cliente) => 
      cliente.nome_fantasia.toLowerCase().includes(texto.toLowerCase()) ||
      cliente.razao_social.toLowerCase().includes(texto.toLowerCase()) ||
      cliente.email.toLowerCase().includes(texto.toLowerCase()) ||
      cliente.cnpj.includes(texto.replace(/\D/g, ''))
    );

    setClientesFiltrados(filtrados);
  }, [clientes]);

  const onRefresh = () => {
    setRefreshing(true);
    carregarClientes();
  };

  const editarCliente = (cliente) => {
    navigation.navigate('AdicionarClientes', { cliente });
  };

  const confirmarExclusao = (cliente) => {
    Alert.alert(
      'Confirmar Exclusão',
      `Deseja excluir o cliente "${cliente.nome_fantasia}"?\n\nEsta ação não pode ser desfeita.`,
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: () => excluirCliente(cliente),
        },
      ]
    );
  };

  const excluirCliente = async (cliente) => {
    try {
      const sucesso = await databaseService.deleteCustomer(cliente.id);
      if (sucesso) {
        Alert.alert('Sucesso', 'Cliente excluído com sucesso!');
        carregarClientes();
      }
    } catch (error) {
      console.error('Erro ao excluir cliente:', error);
      Alert.alert('Erro', 'Não foi possível excluir o cliente. Tente novamente.');
    }
  };

  const formatarCNPJ = (cnpj) => {
    return cnpj
      .replace(/(\d{2})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d)/, '$1/$2')
      .replace(/(\d{4})(\d{1,2})/, '$1-$2');
  };

  const renderClienteItem = ({ item }) => (
    <View style={styles.clienteItem}>
      <View style={styles.clienteHeader}>
        <Text style={styles.nomeCliente} numberOfLines={1}>
          {item.nome_fantasia}
        </Text>
        <View style={styles.statusBadge}>
          <Text style={styles.statusText}>Ativo</Text>
        </View>
      </View>
      
      <Text style={styles.razaoSocial} numberOfLines={1}>
        {item.razao_social}
      </Text>
      
      <View style={styles.clienteInfo}>
        <Text style={styles.infoText}>
          📧 {item.email}
        </Text>
        <Text style={styles.infoText}>
          📄 {formatarCNPJ(item.cnpj)}
        </Text>
        <Text style={styles.infoText}>
          📍 {item.rua}, {item.numero} - {item.bairro} - {item.cidade} - {item.estado}
        </Text>
        <Text style={styles.infoText}>
          🏷️ CEP: {item.cep}
        </Text>
        <Text style={styles.infoText}>
          📞 {item.telefone}
        </Text>
      </View>

      <View style={styles.actionButtons}>
        <TouchableOpacity
          style={styles.editButton}
          onPress={() => editarCliente(item)}
        >
          <Text style={styles.editButtonText}>✏️ Editar</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => confirmarExclusao(item)}
        >
          <Text style={styles.deleteButtonText}>🗑️ Excluir</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderEmptyList = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyTitle}>👥 Nenhum cliente encontrado</Text>
      <Text style={styles.emptyText}>
        {searchText ? 
          'Tente ajustar os termos da sua busca' : 
          'Cadastre o primeiro cliente para começar'
        }
      </Text>
      {!searchText && (
        <TouchableOpacity 
          style={styles.addButton}
          onPress={() => navigation.navigate('AdicionarClientes')}
        >
          <Text style={styles.addButtonText}>➕ Adicionar Cliente</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>Carregando clientes...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Clientes Cadastrados</Text>
        <TouchableOpacity 
          style={styles.addHeaderButton}
          onPress={() => navigation.navigate('AdicionarClientes')}
        >
          <Text style={styles.addHeaderButtonText}>➕</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Buscar por nome, email ou CNPJ..."
          value={searchText}
          onChangeText={filtrarClientes}
          returnKeyType="search"
        />
      </View>

      <Text style={styles.countText}>
        {clientesFiltrados.length} cliente{clientesFiltrados.length !== 1 ? 's' : ''} encontrado{clientesFiltrados.length !== 1 ? 's' : ''}
      </Text>

      <FlatList
        data={clientesFiltrados}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderClienteItem}
        contentContainerStyle={[
          styles.listContainer,
          clientesFiltrados.length === 0 && styles.emptyListContainer
        ]}
        ListEmptyComponent={renderEmptyList}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[Colors.primary]}
            tintColor={Colors.primary}
          />
        }
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.md,
    marginBottom: Spacing.md,
  },
  title: {
    fontSize: Typography.fontSize.title,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.primary,
  },
  addHeaderButton: {
    backgroundColor: Colors.primary,
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    ...Shadows.medium,
  },
  addHeaderButtonText: {
    color: Colors.textWhite,
    fontSize: 20,
    fontWeight: 'bold',
  },
  searchContainer: {
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.md,
  },
  searchInput: {
    backgroundColor: Colors.cardBackground,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    fontSize: Typography.fontSize.md,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadows.small,
  },
  countText: {
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.sm,
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
    fontWeight: Typography.fontWeight.medium,
  },
  listContainer: {
    paddingHorizontal: Spacing.md,
  },
  emptyListContainer: {
    flex: 1,
  },
  clienteItem: {
    backgroundColor: Colors.cardBackground,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    borderLeftWidth: 4,
    borderLeftColor: Colors.primary,
    ...Shadows.medium,
  },
  clienteHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  nomeCliente: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
    flex: 1,
    marginRight: Spacing.sm,
  },
  statusBadge: {
    backgroundColor: Colors.success,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs / 2,
    borderRadius: BorderRadius.full,
  },
  statusText: {
    color: Colors.textWhite,
    fontSize: Typography.fontSize.xs,
    fontWeight: Typography.fontWeight.medium,
    textTransform: 'uppercase',
  },
  razaoSocial: {
    fontSize: Typography.fontSize.md,
    color: Colors.textSecondary,
    fontWeight: Typography.fontWeight.medium,
    marginBottom: Spacing.sm,
  },
  clienteInfo: {
    marginBottom: Spacing.md,
  },
  infoText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs / 2,
    lineHeight: Typography.fontSize.sm * Typography.lineHeight.normal,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  editButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    marginRight: Spacing.sm,
    ...Shadows.small,
  },
  editButtonText: {
    color: Colors.textWhite,
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.medium,
  },
  deleteButton: {
    backgroundColor: Colors.error,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    ...Shadows.small,
  },
  deleteButtonText: {
    color: Colors.textWhite,
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.medium,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: Spacing.xxl,
    paddingHorizontal: Spacing.lg,
  },
  emptyTitle: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
    textAlign: 'center',
  },
  emptyText: {
    fontSize: Typography.fontSize.md,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: Spacing.lg,
    lineHeight: Typography.fontSize.md * Typography.lineHeight.normal,
  },
  addButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    ...Shadows.medium,
  },
  addButtonText: {
    color: Colors.textWhite,
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.semibold,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.background,
  },
  loadingText: {
    fontSize: Typography.fontSize.md,
    color: Colors.textSecondary,
    marginTop: Spacing.md,
  },
});