import React from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity } from 'react-native';

const CustomAlert = ({ visible, type, title, message, onConfirm }) => {
    if (!visible) return null;

    return (
        <Modal
            transparent={true}
            animationType="fade"
            visible={visible}
            onRequestClose={onConfirm}
        >
            <View style={styles.overlay}>
                <View style={styles.alertBox}>
                    <Text style={[styles.title, type === 'error' ? styles.titleError : styles.titleSuccess]}>
                        {title || (type === 'error' ? 'Error' : 'Success')}
                    </Text>
                    <Text style={styles.message}>{message}</Text>
                    <TouchableOpacity
                        style={[styles.button, type === 'error' ? styles.buttonError : styles.buttonSuccess]}
                        onPress={onConfirm}
                    >
                        <Text style={styles.buttonText}>OK</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>
    );
};

export default CustomAlert;

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    alertBox: {
        width: '80%',
        backgroundColor: '#fff',
        borderRadius: 15,
        padding: 20,
        alignItems: 'center',
        elevation: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 5,
    },
    title: {
        fontSize: 22,
        fontFamily: 'Poppins-Bold',
        marginBottom: 10,
    },
    titleError: {
        color: '#ff7474ff',
    },
    titleSuccess: {
        color: 'rgb(0, 150, 136)',
    },
    message: {
        fontSize: 16,
        fontFamily: 'Poppins-Regular',
        color: '#333',
        textAlign: 'center',
        marginBottom: 20,
    },
    button: {
        paddingVertical: 10,
        paddingHorizontal: 30,
        borderRadius: 10,
        minWidth: 100,
        alignItems: 'center',
    },
    buttonError: {
        backgroundColor: '#ff7474ff',
    },
    buttonSuccess: {
        backgroundColor: 'rgb(0, 150, 136)',
    },
    buttonText: {
        color: '#fff',
        fontSize: 16,
        fontFamily: 'Poppins-Bold',
    },
});
