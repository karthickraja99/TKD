import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GetContextProvider } from './src/Common/Context';

// Import Screens
import SplashScreen from './src/Components/SplashScreen';
import Login from './src/Components/Login';
import LoginScreen from './src/Components/LoginScreen';
import Dashboard from './src/Components/Dashboard';
import AttendanceScreen from './src/Components/AttendanceScreen';
import TransportScreen from './src/Components/TransportScreen';
import StockInScreen from './src/Components/StockInScreen';
import StockOutScreen from './src/Components/StockOutScreen';
import PayAdvanceScreen from './src/Components/PayAdvanceScreen';
import CreateRole from './src/Components/createRole';
import CreateUser from './src/Components/createUser';
import ProfileScreen from './src/Components/ProfileScreen';
import Signup from './src/Components/Signup';
import ErrorBoundary from './src/Components/ErrorBoundary';

const Stack = createStackNavigator();

const App = () => {
    return (
        <SafeAreaProvider>
            <ErrorBoundary>
                <GetContextProvider>
                    <NavigationContainer>
                        <Stack.Navigator initialRouteName="Splash" screenOptions={{ headerShown: false }}>
                            <Stack.Screen name="Splash" component={SplashScreen} />
                            {/* <Stack.Screen name="Login" component={Login} /> */}
                            <Stack.Screen name="LoginScreen" component={LoginScreen} />
                            <Stack.Screen name="Dashboard" component={Dashboard} />
                            <Stack.Screen name="Attendance" component={AttendanceScreen} />
                            <Stack.Screen name="Transport" component={TransportScreen} />
                            <Stack.Screen name="StockIn" component={StockInScreen} />
                            <Stack.Screen name="StockOut" component={StockOutScreen} />
                            <Stack.Screen name="PayAdvance" component={PayAdvanceScreen} />
                            <Stack.Screen name="createRole" component={CreateRole} />
                            <Stack.Screen name="createUser" component={CreateUser} />
                            <Stack.Screen name="ProfileScreen" component={ProfileScreen} />
                            <Stack.Screen name="Signup" component={Signup} />
                        </Stack.Navigator>
                    </NavigationContainer>
                </GetContextProvider>
            </ErrorBoundary>
        </SafeAreaProvider>
    );
};

export default App;
