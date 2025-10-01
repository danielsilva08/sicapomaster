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
  Modal
} from 'react-native';
import { Colors, Spacing, Typography, BorderRadius, Shadows } from '../styles/colors';
import databaseService from '../services/DatabaseService';

export default function ProdutosScreen({ navigation }) {
  const [produtos, setProdutos] = useState([]);
  const [produtosFiltrados, setProdutosFiltrados] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  // Estados para o formulário
  const [formData, setFormData] = useState({
    descricao: '',
    formato: '',
    precoUnitario: '',
    estoque: '0'
  });

  const carregarProdutos = async () => {
    try {
      const produtosData = await databaseService.getProducts();
      setProdutos(produtosData);
      setProdutosFiltrados(produtosData);
    } catch (error) {
      console.error('Erro ao carregar produtos:', error);
      Alert.alert('Erro', 'Não foi possível carregar os produtos.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    carregarProdutos();
  }, []);

  useEffect(() => {
    // Atualizar lista quando a tela recebe foco
    const unsubscribe = navigation.addListener('focus', () => {
      carregarProdutos();
    });

    return unsubscribe;
  }, [navigation]);

  const filtrarProdutos = useCallback((texto) => {
    setSearchText(texto);
    
    if (!texto.trim()) {
      setProdutosFiltrados(produtos);
      return;
    }

    const filtrados = produtos.filter((produto) => 
      produto.descricao.toLowerCase().includes(texto.toLowerCase()) ||
      produto.formato.toLowerCase().includes(texto.toLowerCase())
    );

    setProdutosFiltrados(filtrados);
  }, [produtos]);

  const onRefresh = () => {
    setRefreshing(true);
    carregarProdutos();
  };

  const abrirModalAdicionar = () => {
    setEditingProduct(null);
    setFormData({
      descricao: '',
      formato: '',
      precoUnitario: '',
      estoque: '0'
    });
    setShowAddModal(true);
  };

  const abrirModalEditar = (produto) => {
    setEditingProduct(produto);
    setFormData({
      descricao: produto.descricao,
      formato: produto.formato,
      precoUnitario: produto.preco_unitario.toString(),
      estoque: produto.estoque.toString()
    });
    setShowAddModal(true);
  };

  // Função para normalizar preço (aceita vírgula ou ponto decimal)
  const normalizarPreco = (preco) => {
    if (!preco || typeof preco !== 'string') return preco;
    // Substitui vírgula por ponto para parseFloat funcionar com formato brasileiro
    return preco.replace(',', '.');
  };

  const validarFormulario = () => {
    if (!formData.descricao.trim()) {
      Alert.alert('Erro', 'Descrição é obrigatória!');
      return false;
    }
    if (!formData.formato.trim()) {
      Alert.alert('Erro', 'Formato é obrigatório!');
      return false;
    }
    
    const precoNormalizado = normalizarPreco(formData.precoUnitario.trim());
    if (!precoNormalizado || isNaN(parseFloat(precoNormalizado))) {
      Alert.alert('Erro', 'Preço unitário deve ser um número válido!\nUse ponto ou vírgula como separador decimal.');
      return false;
    }
    const preco = parseFloat(precoNormalizado);
    if (preco <= 0) {
      Alert.alert('Erro', 'Preço unitário deve ser maior que zero!');
      return false;
    }
    
    if (!formData.estoque.trim() || isNaN(parseInt(formData.estoque))) {
      Alert.alert('Erro', 'Estoque deve ser um número válido!');
      return false;
    }
    if (parseInt(formData.estoque) < 0) {
      Alert.alert('Erro', 'Estoque não pode ser negativo!');
      return false;
    }
    return true;
  };

  const salvarProduto = async () => {
    if (!validarFormulario()) return;

    try {
      const precoNormalizado = normalizarPreco(formData.precoUnitario.trim());
      const produtoData = {
        descricao: formData.descricao.trim(),
        formato: formData.formato.trim(),
        precoUnitario: parseFloat(precoNormalizado),
        estoque: parseInt(formData.estoque),
        ativo: true
      };

      if (editingProduct) {
        const sucesso = await databaseService.updateProduct(editingProduct.id, produtoData);
        if (sucesso) {
          Alert.alert('Sucesso', 'Produto atualizado com sucesso!');
          setShowAddModal(false);
          carregarProdutos();
        }
      } else {
        const produtoId = await databaseService.createProduct(produtoData);
        if (produtoId) {
          Alert.alert('Sucesso', 'Produto cadastrado com sucesso!');
          setShowAddModal(false);
          carregarProdutos();
        }
      }
    } catch (error) {
      console.error('Erro ao salvar produto:', error);
      Alert.alert('Erro', 'Erro ao salvar produto. Tente novamente.');
    }
  };

  const confirmarExclusao = (produto) => {
    Alert.alert(
      'Confirmar Exclusão',
      `Deseja excluir o produto "${produto.descricao}"?\n\nEste produto será desativado do sistema.`,
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: () => excluirProduto(produto),
        },
      ]
    );
  };

  const excluirProduto = async (produto) => {
    try {
      const sucesso = await databaseService.deleteProduct(produto.id);
      if (sucesso) {
        Alert.alert('Sucesso', 'Produto excluído com sucesso!');
        carregarProdutos();
      }
    } catch (error) {
      console.error('Erro ao excluir produto:', error);
      Alert.alert('Erro', 'Não foi possível excluir o produto. Tente novamente.');
    }
  };

  const formatarPreco = (preco) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(preco);
  };

  const renderProdutoItem = ({ item }) => (
    <View style={styles.produtoItem}>
      <View style={styles.produtoHeader}>
        <Text style={styles.nomeProduto} numberOfLines={2}>
          {item.descricao}
        </Text>
        <Text style={styles.precoProduto}>
          {formatarPreco(item.preco_unitario)}
        </Text>
      </View>
      
      <Text style={styles.formatoProduto}>
        📏 {item.formato}
      </Text>
      
      <View style={styles.produtoInfo}>
        <Text style={styles.infoText}>
          📦 Estoque: {item.estoque} un.
        </Text>
        <Text style={styles.infoText}>
          📅 Criado: {new Date(item.created_at).toLocaleDateString('pt-BR')}
        </Text>
      </View>

      <View style={styles.actionButtons}>
        <TouchableOpacity
          style={styles.editButton}
          onPress={() => abrirModalEditar(item)}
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
      <Text style={styles.emptyTitle}>📦 Nenhum produto encontrado</Text>
      <Text style={styles.emptyText}>
        {searchText ? 
          'Tente ajustar os termos da sua busca' : 
          'Cadastre o primeiro produto para começar'
        }
      </Text>
      {!searchText && (
        <TouchableOpacity 
          style={styles.addButton}
          onPress={abrirModalAdicionar}
        >
          <Text style={styles.addButtonText}>➕ Adicionar Produto</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>Carregando produtos...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Catálogo de Produtos</Text>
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
          placeholder="Buscar por descrição ou formato..."
          value={searchText}
          onChangeText={filtrarProdutos}
          returnKeyType="search"
        />
      </View>

      <Text style={styles.countText}>
        {produtosFiltrados.length} produto{produtosFiltrados.length !== 1 ? 's' : ''} encontrado{produtosFiltrados.length !== 1 ? 's' : ''}
      </Text>

      <FlatList
        data={produtosFiltrados}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderProdutoItem}
        contentContainerStyle={[
          styles.listContainer,
          produtosFiltrados.length === 0 && styles.emptyListContainer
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
        numColumns={1}
      />

      {/* Modal para adicionar/editar produto */}
      <Modal
        visible={showAddModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowAddModal(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>
              {editingProduct ? 'Editar Produto' : 'Adicionar Produto'}
            </Text>
            <TouchableOpacity
              style={styles.modalCloseButton}
              onPress={() => setShowAddModal(false)}
            >
              <Text style={styles.modalCloseText}>✕</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.modalContent}>
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Descrição *</Text>
              <TextInput
                style={styles.input}
                placeholder="Digite a descrição do produto"
                value={formData.descricao}
                onChangeText={(text) => setFormData({...formData, descricao: text})}
                maxLength={100}
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Formato *</Text>
              <TextInput
                style={styles.input}
                placeholder="Ex: Retangular, Quadrado, Oval..."
                value={formData.formato}
                onChangeText={(text) => setFormData({...formData, formato: text})}
                maxLength={50}
              />
            </View>

            <View style={styles.row}>
              <View style={[styles.inputContainer, { flex: 2, marginRight: 10 }]}>
                <Text style={styles.label}>Preço Unitário (R$) *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="0.00"
                  value={formData.precoUnitario}
                  onChangeText={(text) => setFormData({...formData, precoUnitario: text})}
                  keyboardType="decimal-pad"
                  maxLength={10}
                />
              </View>

              <View style={[styles.inputContainer, { flex: 1 }]}>
                <Text style={styles.label}>Estoque *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="0"
                  value={formData.estoque}
                  onChangeText={(text) => setFormData({...formData, estoque: text})}
                  keyboardType="numeric"
                  maxLength={6}
                />
              </View>
            </View>

            <View style={styles.modalButtonContainer}>
              <TouchableOpacity 
                style={styles.modalButtonSecondary}
                onPress={() => setShowAddModal(false)}
              >
                <Text style={styles.modalButtonTextSecondary}>Cancelar</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={styles.modalButtonPrimary}
                onPress={salvarProduto}
              >
                <Text style={styles.modalButtonTextPrimary}>
                  {editingProduct ? 'Atualizar' : 'Salvar'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
  produtoItem: {
    backgroundColor: Colors.cardBackground,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    borderLeftWidth: 4,
    borderLeftColor: Colors.accent,
    ...Shadows.medium,
  },
  produtoHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.xs,
  },
  nomeProduto: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.textPrimary,
    flex: 1,
    marginRight: Spacing.sm,
  },
  precoProduto: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.accent,
  },
  formatoProduto: {
    fontSize: Typography.fontSize.md,
    color: Colors.textSecondary,
    fontWeight: Typography.fontWeight.medium,
    marginBottom: Spacing.sm,
  },
  produtoInfo: {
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
    marginBottom: Spacing.md,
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
    ...Shadows.small,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  modalButtonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: Spacing.xl,
    paddingBottom: Spacing.lg,
  },
  modalButtonPrimary: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.md,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    flex: 1,
    marginLeft: Spacing.sm,
    alignItems: 'center',
    ...Shadows.medium,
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
    ...Shadows.small,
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
});