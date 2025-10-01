import React, { useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { Provider as PaperProvider } from 'react-native-paper';
import { StatusBar } from 'expo-status-bar';

// Import screens
import HomeScreen from './src/screens/HomeScreenSimple';
import AdicionarCliente from './src/screens/AdicionarClienteEnhanced';
import ListaClientes from './src/screens/ListaClientesEnhanced';
import ProdutosScreen from './src/screens/ProdutosScreenEnhanced';
import PedidosScreen from './src/screens/PedidosScreenEnhanced';
import { 
  PedidosRealizados
} from './src/screens/PlaceholderScreens';
import LoginScreen from './src/screens/LoginScreens';

// Import theme
import { Colors } from './src/styles/colors';

const Stack = createStackNavigator();

const theme = {
  colors: {
    primary: Colors.primary,
    accent: Colors.accent,
    background: Colors.background,
    surface: Colors.surface,
    text: Colors.textPrimary,
  },
};

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const navigationRef = React.useRef();

  const handleLogin = () => {
    setIsAuthenticated(true);
    navigationRef.current?.reset({
      index: 0,
      routes: [{ name: 'Home' }],
    });
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    navigationRef.current?.reset({
      index: 0,
      routes: [{ name: 'Login' }],
    });
  };

  return (
    <PaperProvider theme={theme}>
      <NavigationContainer ref={navigationRef}>
        <StatusBar style="auto" />
        <Stack.Navigator
          initialRouteName="Login"
          screenOptions={{
            headerStyle: {
              backgroundColor: Colors.primary,
            },
            headerTintColor: Colors.textWhite,
            headerTitleStyle: {
              fontWeight: 'bold',
            },
          }}
        >
          <Stack.Screen 
            name="Login" 
            options={{ headerShown: false }}
          >
            {props => <LoginScreen {...props} onLogin={handleLogin} />}
          </Stack.Screen>
          <Stack.Screen 
            name="Home" 
            options={{ title: 'Sicapo Master' }}
          >
            {props => <HomeScreen {...props} onLogout={handleLogout} />}
          </Stack.Screen>
          <Stack.Screen 
            name="AdicionarClientes" 
            component={AdicionarCliente} 
            options={{ title: 'Adicionar Cliente' }}
          />
          <Stack.Screen 
            name="ListaClientes" 
            component={ListaClientes} 
            options={{ title: 'Lista de Clientes' }}
          />
          <Stack.Screen 
            name="Pedidos" 
            component={PedidosScreen} 
            options={{ title: 'Novo Pedido' }}
          />
          <Stack.Screen 
            name="PedidosRealizados" 
            component={PedidosRealizados} 
            options={{ title: 'Pedidos Realizados' }}
          />
          <Stack.Screen 
            name="Produtos" 
            component={ProdutosScreen} 
            options={{ title: 'Produtos' }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </PaperProvider>
  );
}
