import React from "react";
import { SafeAreaView, StyleSheet, Text, View, TouchableOpacity } from "react-native";

const Login = ({ navigation }) => {
    return (
        <SafeAreaView style={styles.safeArea}>
            <View style={styles.initialDiv}>
                <Text style={styles.headerText}>Welcome</Text>
                <Text style={styles.descriptionText}>
                    Track and manage your construction assets with ease.
                </Text>
                <TouchableOpacity style={styles.button1} onPress={() => navigation.navigate("LoginScreen")}>
                    <Text style={styles.buttonText1}>Login</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.button2} onPress={() => navigation.navigate("Signup")}>
                    <Text style={styles.buttonText2}>Signup</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
};

export default Login;

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,  // Ensures the SafeAreaView takes up the entire screen
    },
    initialDiv: {
        backgroundColor: "#51158C",
        flex: 1,  // Ensures that the View takes up all available space
        justifyContent: 'flex-end',  // Aligns the children (buttons) at the bottom
        // alignItems: 'center',  // Centers the buttons horizontally
        paddingBottom: 20,  // Adds some space at the bottom
    },
    button1: {
        backgroundColor: '#fff',
        paddingVertical: 15,
        paddingHorizontal: 40,
        borderRadius: 8,
        width: "90%",  // Adjusted to 90% width
        marginVertical: 10,
        marginLeft: 20,
    },
    button2: {
        backgroundColor: '#51158C',
        paddingVertical: 15,
        paddingHorizontal: 40,
        borderRadius: 8,
        width: "90%",  // Adjusted to 90% width
        marginVertical: 10,
        outlineColor: "#fff",
        outlineWidth: 1,
        marginLeft: 20,
    },
    buttonText1: {
        color: '#51158C',
        fontSize: 16,
        fontFamily: 'Poppins-Bold',
        textAlign: "center",  // Text centered
    },
    buttonText2: {
        color: '#fff',
        fontSize: 16,
        fontFamily: 'Poppins-Bold',
        textAlign: "center",  // Text centered
    },
    headerText: {
        color: '#fff',
        fontSize: 24,
        fontFamily: 'Poppins-Bold',
        textAlign: "left",
        marginBottom: 20,
        marginLeft: 20,
    },
    descriptionText: {
        color: '#fff',
        fontSize: 16,
        fontFamily: 'Poppins-Regular',
        textAlign: "left",
        marginBottom: 40,
        paddingHorizontal: 20,
    },
});
