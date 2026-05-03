import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    Alert,
    KeyboardAvoidingView,
    ScrollView,
    Platform,
    useWindowDimensions
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import Icon from 'react-native-vector-icons/Feather';
import CustomModal from './CustomModal';

const Signup = ({ navigation }) => {
    const { width } = useWindowDimensions();
    const isTablet = width > 768;
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confpassword, setconfPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showPasswordconf, setShowPasswordconf] = useState(false);
    const [roles, setRoles] = useState([]);
    const [showRoleDropdown, setShowRoleDropdown] = useState(false);

    const [usernameError, setUsernameError] = useState('');
    const [emailError, setEmailError] = useState('');
    const [passwordError, setPasswordError] = useState('');
    const [confPasswordError, setConfPasswordError] = useState('');
    const [roleError, setRoleError] = useState('');
    const [alertConfig, setAlertConfig] = useState({ visible: false, type: '', message: '' });

    const handleSignup = async () => {
        let isValid = true;

        if (!username) {
            setUsernameError("*Please enter username");
            isValid = false;
        }
        if (!email) {
            setEmailError("*Please enter email");
            isValid = false;
        }
        if (!password) {
            setPasswordError("*Please enter password");
            isValid = false;
        } else {
            const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#])[A-Za-z\d@$!%*?&#]{8,}$/;
            if (!passwordRegex.test(password)) {
                setPasswordError("*Must contain at least 8 chars, uppercase, lowercase, number, and special character.");
                isValid = false;
            }
        }

        if (!confpassword) {
            setConfPasswordError("*Please enter confirm password");
            isValid = false;
        } else if (password !== confpassword) {
            setConfPasswordError("*Password and Confirm Password must match");
            isValid = false;
        }

        if (roles.length === 0) {
            setRoleError("*Please select at least one role");
            isValid = false;
        }

        if (!isValid) return;


        // Convert roles to API format (USER / ADMIN)
        const payload = {
            username: username,
            email: email,
            role: roles.map(r => r.toUpperCase()), // ["USER", "ADMIN"]
            password: password,
        };

        try {
            const response = await fetch(
                // 'https://springboot-demo-31.onrender.com/api/auth/signup',
                'https://tkdgroup.in/api/auth/signup',
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(payload),
                }
            );
            const result = await response.json();

            if (response.ok) {
                setAlertConfig({ visible: true, type: 'success', message: result.message || "User registered successfully!" });
            } else {
                setAlertConfig({ visible: true, type: 'error', message: result.message || "Something went wrong" });
            }

        } catch (error) {
            console.error(error);
            setAlertConfig({ visible: true, type: 'error', message: "Unable to connect to server" });
        }
    };

    const toggleRole = (role) => {
        let updatedRoles;
        if (roles.includes(role)) {
            updatedRoles = roles.filter(r => r !== role);
        } else {
            updatedRoles = [...roles, role];
        }
        setRoles(updatedRoles);
        if (updatedRoles.length > 0) setRoleError('');
    };

    return (
        <SafeAreaView style={styles.container}>
            {/* Top Section */}
            <View style={styles.topBox} />

            {/* Login Form */}
            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0} style={{ flex: 1 }}>
                <ScrollView
                    style={[isTablet && { backgroundColor: "#f5f5f5" }]}
                    contentContainerStyle={[{ flexGrow: 1 }, isTablet && { paddingVertical: 40, backgroundColor: "#f5f5f5" }]}
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                >
                    <View style={[styles.formWrapper, isTablet && styles.tabletCard]}>

                        <Text style={styles.loginTitle}>Sign up</Text>

                        {/* USERNAME FIELD */}
                        <View style={styles.inputContainer}>
                            <Icon name="user" size={20} color="#777" style={styles.leftIcon} />
                            <TextInput
                                placeholderTextColor="#000"
                                style={styles.input}
                                placeholder="Enter Username"
                                value={username}
                                onChangeText={(text) => {
                                    setUsername(text);
                                    if (text) setUsernameError("");
                                }}
                                disableFullscreenUI={true}
                                cursorColor="rgb(0, 150, 136)"
                            />
                        </View>
                        {!!usernameError && <Text style={styles.fieldError}>{usernameError}</Text>}

                        <View style={styles.inputContainer}>
                            <Icon name="mail" size={20} color="#777" style={styles.leftIcon} />
                            <TextInput
                                placeholderTextColor="#000"
                                style={styles.input}
                                placeholder="Enter Email"
                                value={email}
                                onChangeText={(text) => {
                                    setEmail(text);
                                    if (text) setEmailError("");
                                }}
                                disableFullscreenUI={true}
                                cursorColor="rgb(0, 150, 136)"
                            />
                        </View>
                        {!!emailError && <Text style={styles.fieldError}>{emailError}</Text>}

                        {/* ROLE MULTISELECT DROPDOWN */}
                        <TouchableOpacity
                            style={styles.inputContainer}
                            onPress={() => setShowRoleDropdown(!showRoleDropdown)}
                        >
                            <Icon name="users" size={20} color="#777" style={styles.leftIcon} />
                            <Text style={styles.input} numberOfLines={1} ellipsizeMode="tail">
                                {roles.length > 0 ? roles.join(', ') : 'Select Role'}
                            </Text>
                            <Icon
                                name={showRoleDropdown ? 'chevron-up' : 'chevron-down'}
                                size={20}
                                color="#777"
                            />
                        </TouchableOpacity>

                        {showRoleDropdown && (
                            <View style={styles.dropdown}>
                                {['user', 'admin'].map((role) => (
                                    <TouchableOpacity
                                        key={role}
                                        style={styles.dropdownItem}
                                        onPress={() => toggleRole(role)}
                                    >
                                        <Text style={styles.dropdownText}>
                                            {role.charAt(0).toUpperCase() + role.slice(1)}
                                        </Text>
                                        {roles.includes(role) && (
                                            <Icon name="check" size={18} color="rgb(0, 150, 136)" />
                                        )}
                                    </TouchableOpacity>
                                ))}
                            </View>
                        )}
                        {!!roleError && <Text style={styles.fieldError}>{roleError}</Text>}


                        {/* PASSWORD FIELD */}
                        <View style={styles.inputContainer}>
                            <Icon name="lock" size={20} color="#777" style={styles.leftIcon} />
                            <TextInput placeholderTextColor="#000"
                                style={[styles.input, Platform.OS === 'android' && !showPassword && { fontFamily: 'normal' }]}
                                placeholder="Enter Password"
                                secureTextEntry={!showPassword}
                                value={password}
                                onChangeText={(text) => {
                                    setPassword(text);
                                    if (text) setPasswordError("");
                                }}
                                disableFullscreenUI={true}
                                cursorColor="rgb(0, 150, 136)"
                            />

                            {/* Eye Icon */}
                            <TouchableOpacity
                                onPress={() => setShowPassword(!showPassword)}
                                style={styles.eyeIcon}
                            >
                                <Icon
                                    name={showPassword ? 'eye' : 'eye-off'}
                                    size={20}
                                    color="#777"
                                />
                            </TouchableOpacity>
                        </View>
                        {!!passwordError && <Text style={styles.fieldError}>{passwordError}</Text>}

                        {/* PASSWORD FIELD */}
                        <View style={styles.inputContainer}>
                            <Icon name="lock" size={20} color="#777" style={styles.leftIcon} />
                            <TextInput placeholderTextColor="#000"
                                style={[styles.input, Platform.OS === 'android' && !showPasswordconf && { fontFamily: 'normal' }]}
                                placeholder="Enter Confirm Password"
                                secureTextEntry={!showPasswordconf}
                                value={confpassword}
                                onChangeText={(text) => {
                                    setconfPassword(text);
                                    if (text) setConfPasswordError("");
                                }}
                                disableFullscreenUI={true}
                                cursorColor="rgb(0, 150, 136)"
                            />

                            {/* Eye Icon */}
                            <TouchableOpacity
                                onPress={() => setShowPasswordconf(!showPasswordconf)}
                                style={styles.eyeIcon}
                            >
                                <Icon
                                    name={showPasswordconf ? 'eye' : 'eye-off'}
                                    size={20}
                                    color="#777"
                                />
                            </TouchableOpacity>
                        </View>
                        {!!confPasswordError && <Text style={styles.fieldError}>{confPasswordError}</Text>}

                        {/* LOGIN BUTTON */}
                        <TouchableOpacity style={styles.loginButton} onPress={handleSignup}>
                            <Text style={styles.loginText}>Sign up</Text>
                        </TouchableOpacity>
                        <View style={styles.signupContainer}>
                            <Text style={styles.signupText}>Already have an account?</Text>
                            <TouchableOpacity onPress={() => navigation.goBack()}>
                                <Text style={styles.signupLink}> Login</Text>
                            </TouchableOpacity>
                        </View>
                        <View style={{ height: 100 }} />
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
            <CustomModal
                visible={alertConfig.visible}
                type={alertConfig.type}
                message={alertConfig.message}
                onConfirm={() => {
                    setAlertConfig({ ...alertConfig, visible: false });
                    if (alertConfig.type === 'success') {
                        navigation.navigate('LoginScreen');
                    }
                }}
            />
        </SafeAreaView >
    );
};

export default Signup;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },

    topBox: {
        height: '30%',
        backgroundColor: 'rgb(0, 150, 136)',
        borderBottomLeftRadius: 80,
        borderBottomRightRadius: 80,
    },

    formWrapper: {
        marginTop: -40,
        paddingHorizontal: 25,
    },
    tabletCard: {
        backgroundColor: "#fff",
        borderRadius: 20,
        elevation: 10,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.1,
        shadowRadius: 20,
        maxWidth: 600,
        width: "90%",
        alignSelf: "center",
        padding: 40,
        marginTop: 40,
    },

    loginTitle: {
        textAlign: 'center',
        fontSize: 26,
        fontFamily: 'Poppins-Bold',
        color: '#fff',
        marginBottom: 30,
    },

    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 8,
        height: 48,
        marginBottom: 15,
        paddingHorizontal: 10,
        backgroundColor: '#fff',
    },

    leftIcon: {
        marginRight: 8,
    },

    input: {
        flex: 1,
        fontSize: 16,
        color: "#000",
        fontFamily: "Poppins-Regular",
    },

    eyeIcon: {
        paddingHorizontal: 6,
    },

    loginButton: {
        backgroundColor: 'rgb(0, 150, 136)',
        paddingVertical: 14,
        borderRadius: 8,
        alignItems: 'center',
        marginTop: 15,
        marginBottom: 40,
    },

    loginText: {
        color: '#fff',
        fontSize: 18,
        fontFamily: 'Poppins-Bold',
    },
    signupContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginTop: 20,
        paddingBottom: 30,
    },

    signupText: {
        fontSize: 14,
        color: '#777',
    },

    signupLink: {
        fontSize: 14,
        color: '#007AFF',
        fontFamily: 'Poppins-Bold',
    },
    dropdown: {
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 8,
        marginTop: -10,
        marginBottom: 20,
    },

    dropdownItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 6,
        paddingHorizontal: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
    },

    dropdownText: {
        fontSize: 16,
        color: '#333',
    },

    fieldError: {
        color: "red",
        fontSize: 12,
        marginTop: -10,
        marginBottom: 10,
        marginLeft: 5,
        fontFamily: "Poppins-Light",
    },

});
