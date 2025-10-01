import { useNavigation } from "@react-navigation/native";
import { View, Text, StyleSheet, TouchableOpacity, TextInput, ScrollView } from "react-native";
import { useState } from 'react';

export default function PedidosScreen() {
    const navigation = useNavigation();
    const [clienteBusca, setClienteBusca] = useState('');
    const [showClienteDropdown, setShowClienteDropdown] = useState(false);
    const [clientes, setClientes] = useState([
        { id: 1, nome_fantasia: 'Cliente A' },
        { id: 2, nome_fantasia: 'Cliente B' },
        { id: 3, nome_fantasia: 'Cliente C' }
    ]); // Exemplo, substitua pelo seu carregamento real
    const [novoPedido, setNovoPedido] = useState({ customer_id: null });

    const voltar = () => {
        navigation.goBack();
    }

    return (
        <View style={styles.container}>
            <Text style={styles.texto}>Pedidos</Text>
            <TouchableOpacity style={styles.button} onPress={voltar}>
                <Text style={styles.buttonText}>Finalizar</Text>
            </TouchableOpacity>
               {/* Seleção de Cliente com campo clicável */}
               <View style={styles.inputContainer}>
                   <Text style={styles.label}>Cliente *</Text>
                   {novoPedido.customer_id ? (
                       <View style={styles.buscaWrapper}>
                           <Text style={styles.lupaIcon}>👤</Text>
                           <Text style={styles.clienteSelectedText}>
                               {clientes.find(c => c.id === novoPedido.customer_id)?.nome_fantasia}
                           </Text>
                           <TouchableOpacity onPress={() => setNovoPedido({ customer_id: null })}>
                               <Text style={{ color: '#e00', marginLeft: 10, fontWeight: 'bold' }}>✕</Text>
                           </TouchableOpacity>
                       </View>
                   ) : (
                       <TouchableOpacity style={styles.buscaWrapper} onPress={() => setShowClienteDropdown(true)}>
                           <Text style={styles.lupaIcon}>🔍</Text>
                           <Text style={styles.clientePlaceholderText}>
                               {clienteBusca || 'Buscar cliente...'}
                           </Text>
                       </TouchableOpacity>
                   )}
                   {!novoPedido.customer_id && showClienteDropdown && (
                       <View style={styles.clienteDropdown}>
                           <TextInput
                               style={styles.clienteBuscaInput}
                               placeholder="Buscar cliente..."
                               value={clienteBusca}
                               onChangeText={setClienteBusca}
                               autoFocus
                           />
                           <ScrollView style={{ maxHeight: 140 }}>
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
                                               setShowClienteDropdown(false);
                                               setClienteBusca('');
                                           }}
                                       >
                                           <Text style={[ 
                                               styles.clienteChipText,
                                               novoPedido.customer_id === cliente.id && styles.clienteChipTextSelected
                                           ]}>
                                               {cliente.nome_fantasia}
                                           </Text>
                                       </TouchableOpacity>
                                   ))}
                               {clientes.filter(cliente => cliente.nome_fantasia.toLowerCase().includes(clienteBusca.toLowerCase())).length === 0 && (
                                   <Text style={{ color: '#888', padding: 10 }}>Nenhum cliente encontrado</Text>
                               )}
                           </ScrollView>
                       </View>
                   )}
               </View>
        </View>
    )
}

const styles = StyleSheet.create({
   buscaWrapper: {
       flexDirection: 'row',
       alignItems: 'center',
       backgroundColor: '#f5f5f5',
       borderWidth: 1,
       borderColor: '#ccc',
       borderRadius: 8,
       paddingHorizontal: 8,
       marginBottom: 8,
   },
   lupaIcon: {
       fontSize: 18,
       marginRight: 8,
       color: '#888',
   },
   clienteBuscaInput: {
       backgroundColor: '#f5f5f5',
       borderWidth: 1,
       borderColor: '#ccc',
       borderRadius: 8,
       padding: 10,
       marginBottom: 8,
       fontSize: 16,
   },
    container: {
        flex: 1,
        backgroundColor: 'black',
        padding: 20,
        alignItems: 'center',
      },
      texto: {
          color: 'white',
          fontSize: 25
      },
      button: {
          backgroundColor: '#1e90ff',
          padding: 15,
          borderRadius: 5,
          alignItems: 'center',
        },
        buttonText: {
          color: 'white',
          fontSize: 16,
        },
       clienteSelectField: {
           backgroundColor: '#f5f5f5',
           borderWidth: 1,
           borderColor: '#ccc',
           borderRadius: 8,
           padding: 12,
           marginBottom: 8,
       },
       clientePlaceholderText: {
           color: '#888',
           fontSize: 16,
       },
       clienteSelectedText: {
           color: '#222',
           fontSize: 16,
           fontWeight: 'bold',
       },
       clienteDropdown: {
           maxHeight: 180,
           backgroundColor: '#fff',
           borderRadius: 8,
           borderWidth: 1,
           borderColor: '#ccc',
           marginTop: 2,
           marginBottom: 8,
           elevation: 2,
       },
});