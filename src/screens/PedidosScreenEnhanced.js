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
  ActivityIndicator,
  Modal,
  ScrollView,
  SafeAreaView
} from 'react-native';
import { Colors, Spacing, Typography, BorderRadius, Shadows } from '../styles/colors';
import databaseService from '../services/DatabaseService';

export default function PedidosScreen({ navigation }) {
  const [pedidos, setPedidos] = useState([]);
  const [pedidosFiltrados, setPedidosFiltrados] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);

  // Estados para novo pedido
  const [clientes, setClientes] = useState([]);
  const [produtos, setProdutos] = useState([]);
  const [novoPedido, setNovoPedido] = useState({
    customer_id: null,
    observacoes: '',
    itens: []
  });
  // Estados para busca de cliente
  const [clienteBusca, setClienteBusca] = useState('');
  const [clienteBuscaAtivo, setClienteBuscaAtivo] = useState(false);

  const carregarDados = async () => {
    try {
      const [pedidosData, clientesData, produtosData] = await Promise.all([
        databaseService.getOrdersWithDetails(),
        databaseService.getCustomers(),
        databaseService.getProducts()
      ]);
      
      setPedidos(pedidosData);
      setPedidosFiltrados(pedidosData);
      setClientes(clientesData);
      setProdutos(produtosData);
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
      Alert.alert('Erro', 'Não foi possível carregar os dados.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    carregarDados();
  }, []);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      carregarDados();
    });
    return unsubscribe;
  }, [navigation]);

  const filtrarPedidos = useCallback((texto) => {
    setSearchText(texto);
    
    if (!texto.trim()) {
      setPedidosFiltrados(pedidos);
      return;
    }

    const filtrados = pedidos.filter((pedido) => 
      pedido.customer_name?.toLowerCase().includes(texto.toLowerCase()) ||
      pedido.id.toString().includes(texto) ||
      pedido.status?.toLowerCase().includes(texto.toLowerCase())
    );

    setPedidosFiltrados(filtrados);
  }, [pedidos]);

  const onRefresh = () => {
    setRefreshing(true);
    carregarDados();
  };

  const abrirModalAdicionar = () => {
    setNovoPedido({
      customer_id: null,
      observacoes: '',
      itens: []
    });
    setShowAddModal(true);
  };

  const abrirDetalhes = async (pedido) => {
    try {
      const detalhes = await databaseService.getOrderDetails(pedido.id);
      setSelectedOrder({ ...pedido, detalhes });
      setShowDetailsModal(true);
    } catch (error) {
      console.error('Erro ao carregar detalhes:', error);
      Alert.alert('Erro', 'Não foi possível carregar os detalhes do pedido.');
    }
  };

  const adicionarItem = () => {
    setNovoPedido(prev => ({
      ...prev,
      itens: [...prev.itens, { product_id: null, quantidade: 1, preco_unitario: 0 }]
    }));
  };

  const removerItem = (index) => {
    setNovoPedido(prev => ({
      ...prev,
      itens: prev.itens.filter((_, i) => i !== index)
    }));
  };

  const atualizarItem = (index, campo, valor) => {
    setNovoPedido(prev => ({
      ...prev,
      itens: prev.itens.map((item, i) => 
        i === index ? { ...item, [campo]: valor } : item
      )
    }));
  };

  const calcularTotal = () => {
    return novoPedido.itens.reduce((total, item) => {
      const quantidade = Number(item.quantidade) || 0;
      const preco = Number(item.preco_unitario) || 0;
      return total + (quantidade * preco);
    }, 0);
  };

  const salvarPedido = async () => {
    if (!novoPedido.customer_id) {
      Alert.alert('Erro', 'Selecione um cliente!');
      return;
    }
    if (novoPedido.itens.length === 0) {
      Alert.alert('Erro', 'Adicione pelo menos um item!');
      return;
    }

    try {
      const pedidoData = {
        customer_id: novoPedido.customer_id,
        observacoes: novoPedido.observacoes,
        status: 'pendente',
        total: calcularTotal()
      };

      const pedidoId = await databaseService.createOrderWithItems(pedidoData, novoPedido.itens);
      if (pedidoId) {
        Alert.alert('Sucesso', 'Pedido criado com sucesso!');
        setShowAddModal(false);
        carregarDados();
      }
    } catch (error) {
      console.error('Erro ao salvar pedido:', error);
      Alert.alert('Erro', 'Erro ao salvar pedido. Tente novamente.');
    }
  };

  const confirmarExclusao = (pedido) => {
    Alert.alert(
      'Confirmar Exclusão',
      `Deseja excluir o pedido #${pedido.id}?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Excluir', style: 'destructive', onPress: () => excluirPedido(pedido) },
      ]
    );
  };

  const excluirPedido = async (pedido) => {
    try {
      const sucesso = await databaseService.deleteOrder(pedido.id);
      if (sucesso) {
        Alert.alert('Sucesso', 'Pedido excluído com sucesso!');
        carregarDados();
      }
    } catch (error) {
      console.error('Erro ao excluir pedido:', error);
      Alert.alert('Erro', 'Não foi possível excluir o pedido.');
    }
  };

  const formatarPreco = (preco) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(preco);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pendente': return Colors.warning;
      case 'processando': return Colors.primary;
      case 'concluido': return Colors.success;
      case 'cancelado': return Colors.error;
      default: return Colors.textSecondary;
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pendente': return '⏳';
      case 'processando': return '🔄';
      case 'concluido': return '✅';
      case 'cancelado': return '❌';
      default: return '📋';
    }
  };

  const renderPedidoItem = ({ item }) => (
    <View style={styles.pedidoItem}>
      <View style={styles.pedidoHeader}>
        <Text style={styles.pedidoId}>Pedido #{item.id}</Text>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
          <Text style={styles.statusText}>
            {getStatusIcon(item.status)} {item.status?.toUpperCase()}
          </Text>
        </View>
      </View>
      
      <Text style={styles.clienteNome}>👤 {item.customer_name}</Text>
      
      <View style={styles.pedidoInfo}>
        <Text style={styles.infoText}>
          💰 Total: {formatarPreco(item.total)}
        </Text>
        <Text style={styles.infoText}>
          📅 {new Date(item.created_at).toLocaleDateString('pt-BR')}
        </Text>
      </View>

      <View style={styles.actionButtons}>
        <TouchableOpacity
          style={styles.detailsButton}
          onPress={() => abrirDetalhes(item)}
        >
          <Text style={styles.detailsButtonText}>👁️ Detalhes</Text>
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
      <Text style={styles.emptyTitle}>📋 Nenhum pedido encontrado</Text>
      <Text style={styles.emptyText}>
        {searchText ? 
          'Tente ajustar os termos da sua busca' : 
          'Crie o primeiro pedido para começar'
        }
      </Text>
      {!searchText && (
        <TouchableOpacity 
          style={styles.addButton}
          onPress={abrirModalAdicionar}
        >
          <Text style={styles.addButtonText}>➕ Criar Pedido</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>Carregando pedidos...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Gestão de Pedidos</Text>
        <TouchableOpacity 
          style={styles.addHeaderButton}
          onPress={abrirModalAdicionar}
        >
          <Text style={styles.addHeaderButtonText}>➕</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Buscar por cliente, número ou status..."
          value={searchText}
          onChangeText={filtrarPedidos}
          returnKeyType="search"
        />
      </View>

      <Text style={styles.countText}>
        {pedidosFiltrados.length} pedido{pedidosFiltrados.length !== 1 ? 's' : ''} encontrado{pedidosFiltrados.length !== 1 ? 's' : ''}
      </Text>

      <FlatList
        data={pedidosFiltrados}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderPedidoItem}
        contentContainerStyle={[
          styles.listContainer,
          pedidosFiltrados.length === 0 && styles.emptyListContainer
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

      {/* Modal para criar pedido */}
      <Modal
        visible={showAddModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowAddModal(false)}
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Criar Novo Pedido</Text>
            <TouchableOpacity
              style={styles.modalCloseButton}
              onPress={() => setShowAddModal(false)}
            >
              <Text style={styles.modalCloseText}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent} showsVerticalScrollIndicator={false}>
            {/* Seleção de Cliente com busca personalizada */}
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Cliente *</Text>
              {novoPedido.customer_id ? (
                <View>
                  <View style={[styles.clienteInputWrapper, styles.clienteInputWrapperSelecionado]}>
                    <Text style={styles.clienteInputIcon}>👤</Text>
                    <Text style={styles.clienteSelectedText}>
                      <Text style={{ fontWeight: 'bold' }}>
                        {clientes.find(c => c.id === novoPedido.customer_id)?.nome_fantasia}
                      </Text>
                    </Text>
                  </View>
                  <TouchableOpacity style={styles.clienteClearButton} onPress={() => {
                    setNovoPedido(prev => ({ ...prev, customer_id: null }));
                    setClienteBusca('');
                  }}>
                    <View style={styles.cancelClienteButton}>
                      <Text style={{ color: '#000', fontWeight: 'bold', fontSize: 18, marginRight: 8 }}>✕</Text>
                      <Text style={{ color: '#fff', fontWeight: 'bold', fontSize: 13 }}>Cancelar</Text>
                    </View>
                  </TouchableOpacity>
                </View>
              ) : (
                <View style={styles.clienteInputWrapper}>
                  <Text style={styles.clienteInputIcon}>🔍</Text>
                  <TextInput
                    style={[styles.clienteInput, {
                      backgroundColor: Colors.inputBackground,
                      borderColor: Colors.inputBorder,
                      borderWidth: 1,
                      borderRadius: BorderRadius.md,
                      paddingHorizontal: Spacing.md,
                      paddingVertical: Spacing.sm,
                    }]}
                    placeholder="Buscar cliente..."
                    value={clienteBusca}
                    onChangeText={setClienteBusca}
                    onFocus={() => setClienteBuscaAtivo(true)}
                  />
                  {clienteBuscaAtivo && (
                    <View style={styles.clienteDropdown}>
                      <ScrollView style={{ maxHeight: 150, marginTop: 5 }}>
                        {clientes
                          .filter(cliente => cliente.nome_fantasia.toLowerCase().includes(clienteBusca.toLowerCase()))
                          .map((cliente) => (
                            <TouchableOpacity
                              key={cliente.id}
                              style={[
                                styles.clienteChip,
                                novoPedido.customer_id === cliente.id && styles.clienteChipSelected
                              ]}
                              onPress={() => {
                                setNovoPedido(prev => ({ ...prev, customer_id: cliente.id }));
                                setClienteBusca(cliente.nome_fantasia);
                                setClienteBuscaAtivo(false);
                              }}
                            >
                              <Text style={[
                                styles.clienteChipText,
                                novoPedido.customer_id === cliente.id && styles.clienteChipTextSelected,
                                { fontWeight: 'bold' }
                              ]}>
                                {cliente.nome_fantasia}
                              </Text>
                            </TouchableOpacity>
                          ))}
                        {clientes.filter(cliente => cliente.nome_fantasia.toLowerCase().includes(clienteBusca.toLowerCase())).length === 0 && (
                          <Text style={{ color: Colors.textSecondary, padding: 10 }}>Nenhum cliente encontrado</Text>
                        )}
                      </ScrollView>
                    </View>
                  )}
                </View>
              )}
            </View>

            {/* Lista de Itens */}
            <View style={styles.inputContainer}>
              <View style={styles.itensHeader}>
                <Text style={styles.label}>Itens do Pedido</Text>
                <TouchableOpacity
                  style={styles.addItemButton}
                  onPress={adicionarItem}
                >
                  <Text style={styles.addItemButtonText}>➕ Item</Text>
                </TouchableOpacity>
              </View>

              {novoPedido.itens.map((item, index) => (
                <View key={index} style={styles.itemContainer}>
                  <View style={styles.itemHeader}>
                    <Text style={styles.itemLabel}>Item {index + 1}</Text>
                    <TouchableOpacity
                      style={styles.removeItemButton}
                      onPress={() => removerItem(index)}
                    >
                      <Text style={styles.removeItemButtonText}>🗑️</Text>
                    </TouchableOpacity>
                  </View>

                  {/* Seleção de Produto */}
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.produtosList}>
                    {produtos.map((produto) => (
                      <TouchableOpacity
                        key={produto.id}
                        style={[
                          styles.produtoChip,
                          item.product_id === produto.id && styles.produtoChipSelected
                        ]}
                        onPress={() => {
                          atualizarItem(index, 'product_id', produto.id);
                          atualizarItem(index, 'preco_unitario', produto.preco_unitario);
                        }}
                      >
                        <Text style={[
                          styles.produtoChipText,
                          item.product_id === produto.id && styles.produtoChipTextSelected
                        ]}>
                          {produto.descricao} - {formatarPreco(produto.preco_unitario)}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>

                  {/* Quantidade */}
                  <View style={styles.quantidadeContainer}>
                    <Text style={styles.itemInputLabel}>Quantidade:</Text>
                    <View style={styles.quantidadeControls}>
                      <TouchableOpacity
                        style={styles.quantidadeButton}
                        onPress={() => atualizarItem(index, 'quantidade', Math.max(1, item.quantidade - 1))}
                      >
                        <Text style={styles.quantidadeButtonText}>-</Text>
                      </TouchableOpacity>
                      <Text style={styles.quantidadeValue}>{item.quantidade}</Text>
                      <TouchableOpacity
                        style={styles.quantidadeButton}
                        onPress={() => atualizarItem(index, 'quantidade', item.quantidade + 1)}
                      >
                        <Text style={styles.quantidadeButtonText}>+</Text>
                      </TouchableOpacity>
                    </View>
                  </View>

                  <Text style={styles.subtotalText}>
                    Subtotal: {formatarPreco(item.quantidade * item.preco_unitario)}
                  </Text>
                </View>
              ))}
            </View>

            {/* Observações */}
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Observações</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Adicione observações sobre o pedido..."
                value={novoPedido.observacoes}
                onChangeText={(text) => setNovoPedido(prev => ({ ...prev, observacoes: text }))}
                multiline
                numberOfLines={3}
                maxLength={500}
              />
            </View>

            {/* Total */}
            <View style={styles.totalContainer}>
              <Text style={styles.totalLabel}>Total do Pedido:</Text>
              <Text style={styles.totalValue}>{formatarPreco(calcularTotal())}</Text>
            </View>

            <View style={styles.modalButtonContainer}>
              <TouchableOpacity 
                style={styles.modalButtonSecondary}
                onPress={() => setShowAddModal(false)}
              >
                <Text style={styles.modalButtonTextSecondary}>Cancelar</Text>
              </TouchableOpacity>

              {selectedOrder && selectedOrder.id && (
                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={() => {
                    Alert.alert(
                      'Confirmar Exclusão',
                      `Deseja excluir o pedido #${selectedOrder.id}?\n\nEsta ação não pode ser desfeita.`,
                      [
                        { text: 'Cancelar', style: 'cancel' },
                        { text: 'Excluir', style: 'destructive', onPress: async () => {
                            try {
                              setLoading(true);
                              const sucesso = await databaseService.deleteOrder(selectedOrder.id);
                              setLoading(false);
                              if (sucesso) {
                                Alert.alert('Sucesso', 'Pedido excluído com sucesso!');
                                setShowAddModal(false);
                                setShowDetailsModal(false);
                                carregarDados();
                              }
                            } catch (error) {
                              setLoading(false);
                              Alert.alert('Erro', 'Não foi possível excluir o pedido. Tente novamente.');
                            }
                          }
                        }
                      ]
                    );
                  }}
                >
                  <Text style={styles.deleteButtonText}>🗑️ Excluir</Text>
                </TouchableOpacity>
              )}

              <TouchableOpacity 
                style={styles.modalButtonPrimary}
                onPress={salvarPedido}
              >
                <Text style={styles.modalButtonTextPrimary}>Criar Pedido</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </SafeAreaView>
      </Modal>

      {/* Modal de detalhes */}
      <Modal
        visible={showDetailsModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowDetailsModal(false)}
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>
              Detalhes do Pedido #{selectedOrder?.id}
            </Text>
            <TouchableOpacity
              style={styles.modalCloseButton}
              onPress={() => setShowDetailsModal(false)}
            >
              <Text style={styles.modalCloseText}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent} showsVerticalScrollIndicator={false}>
            {selectedOrder && (
              <>
                <View style={styles.detailsSection}>
                  <Text style={styles.detailsSectionTitle}>Informações do Cliente</Text>
                  <Text style={styles.detailsText}>👤 {selectedOrder.customer_name}</Text>
                  <Text style={styles.detailsText}>📧 {selectedOrder.customer_email || 'N/A'}</Text>
                </View>

                <View style={styles.detailsSection}>
                  <Text style={styles.detailsSectionTitle}>Status e Data</Text>
                  <View style={[styles.statusBadge, { backgroundColor: getStatusColor(selectedOrder.status) }]}>
                    <Text style={styles.statusText}>
                      {getStatusIcon(selectedOrder.status)} {selectedOrder.status?.toUpperCase()}
                    </Text>
                  </View>
                  <Text style={styles.detailsText}>
                    📅 Criado em: {new Date(selectedOrder.created_at).toLocaleString('pt-BR')}
                  </Text>
                </View>

                <View style={styles.detailsSection}>
                  <Text style={styles.detailsSectionTitle}>Itens do Pedido</Text>
                  {selectedOrder.detalhes?.map((item, index) => (
                    <View key={index} style={styles.itemDetail}>
                      <Text style={styles.itemDetailTitle}>{item.product_descricao}</Text>
                      <Text style={styles.itemDetailText}>
                        Quantidade: {item.quantidade} x {formatarPreco(item.preco_unitario)}
                      </Text>
                      <Text style={styles.itemDetailSubtotal}>
                        Subtotal: {formatarPreco(item.subtotal)}
                      </Text>
                    </View>
                  ))}
                </View>

                {selectedOrder.observacoes && (
                  <View style={styles.detailsSection}>
                    <Text style={styles.detailsSectionTitle}>Observações</Text>
                    <Text style={styles.observacoesText}>{selectedOrder.observacoes}</Text>
                  </View>
                )}

                <View style={styles.totalDetailContainer}>
                  <Text style={styles.totalDetailLabel}>Total Final:</Text>
                  <Text style={styles.totalDetailValue}>{formatarPreco(selectedOrder.total)}</Text>
                </View>
              </>
            )}
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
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
  pedidoItem: {
    backgroundColor: Colors.cardBackground,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    borderLeftWidth: 4,
    borderLeftColor: Colors.primary,
    ...Shadows.medium,
  },
  pedidoHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  pedidoId: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
  },
  statusBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.sm,
  },
  statusText: {
    color: Colors.textWhite,
    fontSize: Typography.fontSize.xs,
    fontWeight: Typography.fontWeight.bold,
  },
  clienteNome: {
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.textSecondary,
    marginBottom: Spacing.sm,
  },
  pedidoInfo: {
    marginBottom: Spacing.md,
  },
  infoText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs / 2,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  detailsButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    marginRight: Spacing.sm,
    ...Shadows.small,
  },
  detailsButtonText: {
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
  modalContainer: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    backgroundColor: Colors.cardBackground,
  },
  modalTitle: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.primary,
  },
  modalCloseButton: {
    padding: Spacing.sm,
  },
  modalCloseText: {
    fontSize: Typography.fontSize.xl,
    color: Colors.textSecondary,
    fontWeight: 'bold',
  },
  modalContent: {
    flex: 1,
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.lg,
  },
  inputContainer: {
    marginBottom: Spacing.lg,
  },
  label: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  input: {
    backgroundColor: Colors.inputBackground,
    borderWidth: 1,
    borderColor: Colors.inputBorder,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    fontSize: Typography.fontSize.md,
    color: Colors.textPrimary,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  clientesList: {
    marginTop: Spacing.xs,
  },
  clienteChip: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    marginRight: Spacing.sm,
  },
  clienteChipSelected: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  clienteChipText: {
    color: Colors.textPrimary,
    fontSize: Typography.fontSize.sm,
  },
  clienteChipTextSelected: {
    color: Colors.textWhite,
    fontWeight: Typography.fontWeight.semibold,
  },
  itensHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  addItemButton: {
    backgroundColor: Colors.accent,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.sm,
  },
  addItemButtonText: {
    color: Colors.textWhite,
    fontSize: Typography.fontSize.xs,
    fontWeight: Typography.fontWeight.medium,
  },
  itemContainer: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  itemLabel: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.primary,
  },
  removeItemButton: {
    padding: Spacing.xs,
  },
  removeItemButtonText: {
    fontSize: Typography.fontSize.sm,
  },
  produtosList: {
    marginBottom: Spacing.md,
  },
  produtoChip: {
    backgroundColor: Colors.inputBackground,
    borderWidth: 1,
    borderColor: Colors.inputBorder,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.sm,
    marginRight: Spacing.sm,
    maxWidth: 200,
  },
  produtoChipSelected: {
    backgroundColor: Colors.accent,
    borderColor: Colors.accent,
  },
  produtoChipText: {
    color: Colors.textPrimary,
    fontSize: Typography.fontSize.xs,
  },
  produtoChipTextSelected: {
    color: Colors.textWhite,
    fontWeight: Typography.fontWeight.semibold,
  },
  quantidadeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  itemInputLabel: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
  },
  quantidadeControls: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  quantidadeButton: {
    backgroundColor: Colors.primary,
    width: 30,
    height: 30,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantidadeButtonText: {
    color: Colors.textWhite,
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.bold,
  },
  quantidadeValue: {
    marginHorizontal: Spacing.md,
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
    minWidth: 30,
    textAlign: 'center',
  },
  subtotalText: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.accent,
    textAlign: 'right',
  },
  totalContainer: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  totalLabel: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textWhite,
  },
  totalValue: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textWhite,
  },
  modalButtonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.lg,
  },
  modalButtonPrimary: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.md,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    flex: 1,
    marginLeft: Spacing.sm,
    alignItems: 'center',
  },
  modalButtonSecondary: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    flex: 1,
    marginRight: Spacing.sm,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  modalButtonTextPrimary: {
    color: Colors.textWhite,
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.semibold,
  },
  modalButtonTextSecondary: {
    color: Colors.textPrimary,
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.semibold,
  },
  detailsSection: {
    marginBottom: Spacing.lg,
    padding: Spacing.md,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
  },
  detailsSectionTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.primary,
    marginBottom: Spacing.sm,
  },
  detailsText: {
    fontSize: Typography.fontSize.md,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  itemDetail: {
    backgroundColor: Colors.inputBackground,
    padding: Spacing.sm,
    borderRadius: BorderRadius.sm,
    marginBottom: Spacing.sm,
  },
  itemDetailTitle: {
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
  },
  itemDetailText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
  },
  itemDetailSubtotal: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.accent,
    textAlign: 'right',
  },
  observacoesText: {
    fontSize: Typography.fontSize.md,
    color: Colors.textPrimary,
    fontStyle: 'italic',
    lineHeight: Typography.fontSize.md * Typography.lineHeight.normal,
  },
  totalDetailContainer: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  totalDetailLabel: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textWhite,
  },
  totalDetailValue: {
    fontSize: Typography.fontSize.xxl,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textWhite,
  },
  cancelClienteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#d32f2f', // vermelho forte
    borderRadius: 5,
    paddingVertical: 1,
    paddingHorizontal: 3,
    alignSelf: 'flex-start',
    marginTop: 10,
    borderWidth: 2,
    borderColor: '#d32f2f',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  clienteInputWrapperSelecionado: {
  borderColor: Colors.inputBorder,
  borderWidth: 1,
  backgroundColor: Colors.inputBackground,
  borderRadius: BorderRadius.md,
  paddingHorizontal: Spacing.md,
  paddingVertical: Spacing.sm,
  },
});