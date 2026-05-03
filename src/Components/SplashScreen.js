import React, { useEffect } from 'react';
import { View, Image, StyleSheet, StatusBar } from 'react-native';
import Logo from '../Common/assets/Logo.png';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useContextValue } from '../Common/Context';
import { SafeAreaProvider } from 'react-native-safe-area-context';

const SplashScreen = ({ navigation }) => {
    const { setGetUsername, setGetEmail, setGetId, setGetRole, setAccessToken, setGetPhone, setGetPassword } = useContextValue();

    useEffect(() => {
        const checkSession = async () => {
            try {
                const sessionData = await AsyncStorage.getItem('userSession');

                // Wait for 2 seconds for visual effect
                setTimeout(() => {
                    if (sessionData) {
                        const data = JSON.parse(sessionData);
                        // Restore Context
                        setGetUsername(data.username);
                        if (data.password) setGetPassword(data.password);
                        setGetEmail(data.email);
                        setGetId(data.id);
                        setGetRole(data.role);
                        setAccessToken(data.accessToken);
                        setGetPhone(data.phone);

                        navigation.replace('Dashboard');
                    } else {
                        navigation.replace('LoginScreen');
                    }
                }, 2000);
            } catch (error) {
                console.error("Error checking session:", error);
                navigation.replace('LoginScreen');
            }
        };

        checkSession();
    }, [navigation]);

    return (
        <SafeAreaProvider style={styles.container}>
            <StatusBar backgroundColor="rgb(0, 150, 136)" barStyle="light-content" />
            {/* <View style={styles.logoContainer}> */}
            <Image source={Logo} style={styles.logo} resizeMode="contain" />
            {/* </View> */}
        </SafeAreaProvider>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f7f7f7ff',
        justifyContent: 'center',
        alignItems: 'center',
    },
    logoContainer: {
        backgroundColor: '#f7f7f7ff',
        padding: 20,
        borderRadius: 20,
        elevation: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 5 },
        shadowOpacity: 0.3,
        shadowRadius: 5,
    },
    logo: {
        width: 200,
        height: 100,
    },
});

export default SplashScreen;
