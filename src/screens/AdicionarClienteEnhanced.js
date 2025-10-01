import React, { useState } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  StyleSheet, 
  ScrollView, 
  Alert,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator
} from 'react-native';
import { Colors, Spacing, Typography, BorderRadius, Shadows } from '../styles/colors';
import databaseService from '../services/DatabaseService';

export default function AdicionarCliente({ navigation, route }) {
  const isEdit = route?.params?.cliente ? true : false;
  const clienteEdit = route?.params?.cliente || {};

  const [nomeFantasia, setNomeFantasia] = useState(clienteEdit.nome_fantasia || '');
  const [razaoSocial, setRazaoSocial] = useState(clienteEdit.razao_social || '');
  const [email, setEmail] = useState(clienteEdit.email || '');
  const [rua, setRua] = useState(clienteEdit.rua || '');
  const [numero, setNumero] = useState(clienteEdit.numero || '');
  const [bairro, setBairro] = useState(clienteEdit.bairro || '');
  const [cidade, setCidade] = useState(clienteEdit.cidade || '');
  const [estado, setEstado] = useState(clienteEdit.estado || '');
  const [cep, setCep] = useState(clienteEdit.cep || '');
  const [cnpj, setCnpj] = useState(clienteEdit.cnpj || '');
  const [inscricaoEstadual, setInscricaoEstadual] = useState(clienteEdit.inscricao_estadual || '');
  const [telefone, setTelefone] = useState(clienteEdit.telefone || '');
  const [loading, setLoading] = useState(false);

  // Função para formatar CNPJ
  const formatCNPJ = (text) => {
    const onlyNumbers = text.replace(/\D/g, '');
    return onlyNumbers
      .replace(/(\d{2})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d)/, '$1/$2')
      .replace(/(\d{4})(\d{1,2})/, '$1-$2')
      .substring(0, 18);
  };

  // Função para formatar CEP
  const formatCEP = (text) => {
    const onlyNumbers = text.replace(/\D/g, '');
    return onlyNumbers.replace(/(\d{5})(\d)/, '$1-$2').substring(0, 9);
  };

  const validarCampos = () => {
    if (!nomeFantasia.trim()) {
      Alert.alert('Erro', 'Nome Fantasia é obrigatório!');
      return false;
    }
    if (!razaoSocial.trim()) {
      Alert.alert('Erro', 'Razão Social é obrigatória!');
      return false;
    }
    if (!email.trim()) {
      Alert.alert('Erro', 'Email é obrigatório!');
      return false;
    }
    if (!cnpj.trim()) {
      Alert.alert('Erro', 'CNPJ é obrigatório!');
      return false;
    }
    // Removida a obrigatoriedade dos campos de endereço
    if (!telefone.trim()) {
      Alert.alert('Erro', 'Telefone é obrigatório!');
      return false;
    }

    // Validação básica de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      Alert.alert('Erro', 'Digite um email válido!');
      return false;
    }

    return true;
  };

  const salvarCliente = async () => {
    if (!validarCampos()) return;

    setLoading(true);

    try {
      const clienteData = {
        nomeFantasia: nomeFantasia.trim(),
        razaoSocial: razaoSocial.trim(),
        email: email.trim().toLowerCase(),
        rua: rua.trim(),
        numero: numero.trim(),
        bairro: bairro.trim(),
        cidade: cidade.trim(),
        estado: estado.trim().toUpperCase(),
        cep: cep.replace(/\D/g, ''),
        cnpj: cnpj.replace(/\D/g, ''),
        inscricaoEstadual: inscricaoEstadual.trim(),
        telefone: telefone.trim()
      };

      if (isEdit) {
        const sucesso = await databaseService.updateCustomer(clienteEdit.id, clienteData);
        if (sucesso) {
          Alert.alert('Sucesso', 'Cliente atualizado com sucesso!', [
            { text: 'OK', onPress: () => navigation.goBack() }
          ]);
        }
      } else {
        const clienteId = await databaseService.createCustomer(clienteData);
        if (clienteId) {
          Alert.alert('Sucesso', 'Cliente cadastrado com sucesso!', [
            { text: 'OK', onPress: () => navigation.goBack() }
          ]);
        }
      }
    } catch (error) {
      console.error('Erro ao salvar cliente:', error);
      let mensagem = 'Erro ao salvar cliente. Tente novamente.';
      
      if (error.message && error.message.includes('UNIQUE')) {
        if (error.message.includes('email')) {
          mensagem = 'Este email já está cadastrado!';
        } else if (error.message.includes('cnpj')) {
          mensagem = 'Este CNPJ já está cadastrado!';
        }
      }
      
      Alert.alert('Erro', mensagem);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView 
        contentContainerStyle={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.titulo}>
          {isEdit ? 'Editar Cliente' : 'Adicionar Cliente'}
        </Text>

        <View style={styles.formSection}>
          <Text style={styles.sectionTitle}>Informações da Empresa</Text>
          
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Nome Fantasia *</Text>
            <TextInput
              style={styles.input}
              placeholder="Digite o nome fantasia"
              value={nomeFantasia}
              onChangeText={setNomeFantasia}
              maxLength={100}
            />
          </View>
          
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Razão Social *</Text>
            <TextInput
              style={styles.input}
              placeholder="Digite a razão social"
              value={razaoSocial}
              onChangeText={setRazaoSocial}
              maxLength={150}
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Email *</Text>
            <TextInput
              style={styles.input}
              placeholder="email@empresa.com"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              maxLength={100}
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>CNPJ *</Text>
            <TextInput
              style={styles.input}
              placeholder="00.000.000/0000-00"
              value={cnpj}
              onChangeText={(text) => setCnpj(formatCNPJ(text))}
              keyboardType="numeric"
              maxLength={18}
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Inscrição Estadual</Text>
            <TextInput
              style={styles.input}
              placeholder="Digite a inscrição estadual"
              value={inscricaoEstadual}
              onChangeText={setInscricaoEstadual}
              maxLength={20}
            />
          </View>
        </View>

        <View style={styles.formSection}>
          <Text style={styles.sectionTitle}>Endereço</Text>
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Rua/Avenida *</Text>
            <TextInput
              style={styles.input}
              placeholder="Digite o endereço completo"
              value={rua}
              onChangeText={setRua}
              maxLength={200}
            />
          </View>
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Número *</Text>
            <TextInput
              style={styles.input}
              placeholder="Número"
              value={numero}
              onChangeText={setNumero}
              keyboardType="numeric"
              maxLength={10}
            />
          </View>
          <View style={styles.row}>
            <View style={[styles.inputContainer, { flex: 1, marginRight: 10 }]}> 
              <Text style={styles.label}>Bairro *</Text>
              <TextInput
                style={styles.input}
                placeholder="Bairro"
                value={bairro}
                onChangeText={setBairro}
                maxLength={50}
              />
            </View>
            <View style={[styles.inputContainer, { flex: 1 }]}> 
              <Text style={styles.label}>CEP *</Text>
              <TextInput
                style={styles.input}
                placeholder="00000-000"
                value={cep}
                onChangeText={(text) => setCep(formatCEP(text))}
                keyboardType="numeric"
                maxLength={9}
              />
            </View>
          </View>
          <View style={styles.row}>
            <View style={[styles.inputContainer, { flex: 2, marginRight: 10 }]}> 
              <Text style={styles.label}>Cidade *</Text>
              <TextInput
                style={styles.input}
                placeholder="Cidade"
                value={cidade}
                onChangeText={setCidade}
                maxLength={50}
              />
            </View>
            <View style={[styles.inputContainer, { flex: 1 }]}> 
              <Text style={styles.label}>UF *</Text>
              <TextInput
                style={styles.input}
                placeholder="SP"
                value={estado}
                onChangeText={(text) => setEstado(text.toUpperCase())}
                maxLength={2}
                autoCapitalize="characters"
              />
            </View>
          </View>
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Telefone *</Text>
            <TextInput
              style={styles.input}
              placeholder="(99) 99999-9999"
              value={telefone}
              onChangeText={setTelefone}
              keyboardType="phone-pad"
              maxLength={15}
            />
          </View>
        </View>

        <View style={styles.buttonContainer}>
          <TouchableOpacity 
            style={styles.buttonSecondary} 
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.buttonTextSecondary}>Cancelar</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.button, loading && styles.buttonDisabled]} 
            onPress={salvarCliente}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color={Colors.textWhite} />
            ) : (
              <Text style={styles.buttonText}>
                {isEdit ? 'Atualizar Cliente' : 'Salvar Cliente'}
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContainer: {
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.xl,
  },
  titulo: {
    fontSize: Typography.fontSize.title,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.primary,
    textAlign: 'center',
    marginBottom: Spacing.lg,
  },
  formSection: {
    backgroundColor: Colors.cardBackground,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    ...Shadows.medium,
  },
  sectionTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
    paddingBottom: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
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
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: Spacing.lg,
  },
  button: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.md,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    flex: 1,
    marginLeft: Spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.medium,
  },
  buttonSecondary: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    flex: 1,
    marginRight: Spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadows.small,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    color: Colors.textWhite,
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.semibold,
  },
  buttonTextSecondary: {
    color: Colors.textPrimary,
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.semibold,
  },
});