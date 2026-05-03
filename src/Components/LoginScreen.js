// import React, { useContext, useState } from 'react';
// import {
//   View,
//   Text,
//   TextInput,
//   TouchableOpacity,
//   StyleSheet,
//   SafeAreaView,
//   Alert,
//   KeyboardAvoidingView,
//   Image,
// } from 'react-native';

// import Icon from 'react-native-vector-icons/Feather';
// import { ActivityIndicator } from 'react-native';
// import { useContextValue } from '../Common/Context';

// const LoginScreen = ({ navigation }) => {
//   const [username, setUsername] = useState('');
//   const [password, setPassword] = useState('');
//   // const {username,  setUsername, password, setPassword} = useContextValue()
//   const {getUsername, setGetUsername, setGetPassword, getPassword, getId, setGetId, getRole, setGetRole, setGetEmail} = useContextValue()
//   const [showPassword, setShowPassword] = useState(false);
//   const [loading, setLoading] = useState(false);
//   const [errMsg, setErrMsg] = useState("")
//   const [isErr, setIsErr] = useState(false)

//   const handleLogin = async () => {
//     console.log("Button clicked")
//     if (!username || !password) {
//       setIsErr(true)
//       setErrMsg("*Please enter username and password")
//       return;
//     }
//     setLoading(true)

//     try {
//       const response = await fetch(
//         'https://springboot-demo-31.onrender.com/api/auth/signin',
//         {
//           method: 'POST',
//           headers: {
//             'Content-Type': 'application/json',
//           },
//           body: JSON.stringify({
//             username: username,
//             password: password,
//           }),
//         }
//       );

//       const data = await response.json();
//       console.log('Login Response:', data);
//       setGetUsername(data.username)
//       setGetEmail(data.email)
//       setGetId(data.id)
//       setGetRole(data.roles[0])

//       if (response.ok) {
//         setIsErr(false)
//         Alert.alert('Success', 'Login successful');

//         // 👉 If token comes, you can store it later
//         // await AsyncStorage.setItem('token', data.accessToken);

//         navigation.navigate('Dashboard');
//       } else {
//         setIsErr(true)
//         setErrMsg(data.message || '*Invalid credentials')
//         // Alert.alert('Login Failed', data.message || 'Invalid credentials');
//       }
//     } catch (error) {
//       console.error('Login Error:', error);
//       Alert.alert('Error', 'Something went wrong. Please try again.');
//     } finally {
//       setLoading(false); // 🔥 STOP LOADER
//     }
//   };


// return (
//   <SafeAreaView style={styles.container}>
//     <KeyboardAvoidingView behavior="padding" style={styles.wrapper}>

//       <View style={styles.card}>

//         {/* LOGO / TITLE */}
//         <Text style={styles.brandText}>TKD</Text>
//         <Text style={styles.loginTitle}>Login</Text>

//         {/* USERNAME */}
//         <View style={styles.inputContainer}>
//           <Icon name="user" size={20} color="rgb(0, 150, 136)" style={styles.leftIcon} />
//           <TextInput
//             style={styles.input}
//             placeholder="Username"
//             placeholderTextColor="#aaa"
//             value={username}
//             onChangeText={setUsername}
//           />
//         </View>

//         {/* PASSWORD */}
//         <View style={styles.inputContainer}>
//           <Icon name="lock" size={20} color="rgb(0, 150, 136)" style={styles.leftIcon} />
//           <TextInput
//             style={styles.input}
//             placeholder="Password"
//             placeholderTextColor="#aaa"
//             secureTextEntry={!showPassword}
//             value={password}
//             onChangeText={setPassword}
//           />

//           <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
//             <Icon
//               name={showPassword ? 'eye' : 'eye-off'}
//               size={18}
//               color="rgb(0, 150, 136)"
//             />
//           </TouchableOpacity>
//         </View>

//         {/* FORGOT PASSWORD */}
//         {/* <TouchableOpacity style={{ alignSelf: "flex-end", marginBottom: 20 }}>
//           <Text style={styles.forgotText}>Forget your Password?</Text>
//         </TouchableOpacity> */}

//         {/* LOGIN BUTTON */}
//         <TouchableOpacity
//           style={[styles.loginButton, loading && styles.disabledButton]}
//           onPress={handleLogin}
//           disabled={loading}
//         >
//           {loading ? (
//             <ActivityIndicator color="#fff" />
//           ) : (
//             <Text style={styles.loginText}>Login</Text>
//           )}
//         </TouchableOpacity>

//         {isErr && <Text style={styles.errmsg}>{errMsg}</Text>}

//       </View>

//     </KeyboardAvoidingView>
//   </SafeAreaView>
// );

// };

// export default LoginScreen;

// const styles = StyleSheet.create({
//   container: {
//   flex: 1,
//   backgroundColor: "#fff",
//   justifyContent: "center",
// },

// wrapper: {
//   paddingHorizontal: 20,
// },

// card: {
//   backgroundColor: "#fff",
//   borderRadius: 25,
//   padding: 25,
//   elevation: 10,
//   shadowColor:"#727272ff",
// },

// brandText: {
//   fontSize: 28,
//   fontFamily: "Poppins-Bold",
//   color: "rgb(0, 150, 136)",
//   textAlign: "center",
//   marginBottom: 5,
// },

// loginTitle: {
//   fontSize: 16,
//   fontFamily: "Poppins-Medium",
//   color: "#777",
//   textAlign: "center",
//   marginBottom: 30,
// },

// inputContainer: {
//   flexDirection: "row",
//   alignItems: "center",
//   borderWidth: 1,
//   borderColor: "#ddd",
//   borderRadius: 12,
//   paddingHorizontal: 15,
//   height: 48,
//   marginBottom: 15,
// },

// input: {
//   flex: 1,
//   fontFamily: "Poppins-Regular",
//   fontSize: 15,
//   color: "#000",
// },
// leftIcon: { marginRight: 8, },

// forgotText: {
//   fontFamily: "Poppins-Medium",
//   fontSize: 12,
//   color: "rgb(0, 150, 136)",
// },

// loginButton: {
//   backgroundColor: "rgb(0, 150, 136)",
//   paddingVertical: 14,
//   borderRadius: 25,
//   alignItems: "center",
//   marginTop: 10,
// },

// loginText: {
//   color: "#fff",
//   fontSize: 16,
//   fontFamily: "Poppins-Bold",
// },

// errmsg: {
//   color: "red",
//   textAlign: "center",
//   marginTop: 15,
//   fontFamily: "Poppins-Light",
// },

// disabledButton: {
//   opacity: 0.7,
// }

// });


import React, { useContext, useState } from 'react';
import Logo from '../Common/assets/Logo.png'; // adjust path if needed
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Image,
  ScrollView,
  Platform,
  useWindowDimensions
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import Icon from 'react-native-vector-icons/Feather';
import { ActivityIndicator } from 'react-native';
import { useContextValue } from '../Common/Context';
import CustomAlert from './CustomAlert';
import AsyncStorage from '@react-native-async-storage/async-storage';

const LoginScreen = ({ navigation }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  // const {username,  setUsername, password, setPassword} = useContextValue()
  const { getUsername, setGetUsername, setGetPassword, getPassword, getId, setGetId, getRole, setGetRole, setGetEmail, setAccessToken, setGetPhone } = useContextValue()
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errMsg, setErrMsg] = useState("")
  const [isErr, setIsErr] = useState(false)
  const [alertConfig, setAlertConfig] = useState({ visible: false, type: '', message: '' });
  const [forgotAlertVisible, setForgotAlertVisible] = useState(false);
  const { width } = useWindowDimensions();
  const isTablet = width > 768;
  const LogoImage = React.memo(() => (
    <Image source={Logo} style={styles.logo} resizeMode="contain" />
  ));
  const handleLogin = async () => {
    if (!username || !password) {
      setIsErr(true)
      setErrMsg("*Please enter username and password")
      return;
    }
    setLoading(true);
    try {
      const response = await fetch(
        'https://tkdgroup.in/api/auth/signin',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            username: username,
            password: password,
          }),
        }
      );

      const data = await response.json();

      if (response.ok) {
        setGetUsername(data.username)
        setGetEmail(data.email)
        setGetId(data.id)
        setGetRole(data.roles[0])
        setAccessToken(data.accessToken)
        setGetPhone(data.phone)
        setIsErr(false)

        await AsyncStorage.setItem('userSession', JSON.stringify({
          username: data.username,
          password: password,
          email: data.email,
          id: data.id,
          role: data.roles[0],
          accessToken: data.accessToken,
          phone: data.phone
        }));

        setAlertConfig({ visible: true, type: 'success', message: 'Login successful' });
      } else {
        setIsErr(true)
        setErrMsg(data.message || '*Invalid credentials')
      }
    } catch (error) {
      console.error('Login Error:', error);
      setAlertConfig({ visible: true, type: 'error', message: 'Unable to connect to server. Please check your internet.' });
    } finally {
      setLoading(false);
    }
  };


  return (
    <SafeAreaView style={[styles.container, isTablet && { backgroundColor: '#f5f5f5' }]}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0} style={[styles.wrapper, isTablet && { flex: 1 }]}>
        <ScrollView contentContainerStyle={[{ flexGrow: 1 }, isTablet && { paddingVertical: 40, justifyContent: 'center' }]} keyboardShouldPersistTaps="always">
          <View style={[styles.card, isTablet && styles.tabletCard]}>

            {/* LOGO / TITLE */}
            <LogoImage />

            {/* <Text style={styles.welcomeText}>Welcome back again</Text> */}
            <Text style={styles.loginTitle}>Login</Text>

            {/* USERNAME */}
            <View style={styles.inputContainer}>
              <Icon name="user" size={20} color="rgb(0, 150, 136)" style={styles.leftIcon} />
              <TextInput
                style={styles.input}
                placeholder="Username"
                placeholderTextColor="#828080ff"
                value={username}
                onChangeText={setUsername}
                editable={loading ? false : true}
                autoCapitalize="none"
                disableFullscreenUI={true}
                cursorColor="rgb(0, 150, 136)"
              />
            </View>

            {/* PASSWORD */}
            <View style={styles.inputContainer}>
              <Icon name="lock" size={20} color="rgb(0, 150, 136)" style={styles.leftIcon} />
              <TextInput
                style={[styles.input, Platform.OS === 'android' && !showPassword && { fontFamily: 'normal' }]}
                placeholder="Password"
                placeholderTextColor="#828080ff"
                secureTextEntry={!showPassword}
                value={password}
                onChangeText={setPassword}
                editable={loading ? false : true}
                autoCapitalize="none"
                disableFullscreenUI={true}
                cursorColor="rgb(0, 150, 136)"
              />

              <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                <Icon
                  name={showPassword ? 'eye' : 'eye-off'}
                  size={18}
                  color="rgb(0, 150, 136)"
                />
              </TouchableOpacity>
            </View>

            {/* FORGOT PASSWORD */}
            <TouchableOpacity
              style={{ alignSelf: "flex-end", marginBottom: 20 }}
              onPress={() => setForgotAlertVisible(true)}
            >
              <Text style={styles.forgotText}>Forgot Password?</Text>
            </TouchableOpacity>

            {/* LOGIN BUTTON */}
            <TouchableOpacity
              style={[styles.loginButton, loading && styles.disabledButton]}
              onPress={() => handleLogin()}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.loginText}>Login</Text>
              )}
            </TouchableOpacity>

            {isErr && <Text style={styles.errmsg}>{errMsg}</Text>}
            {/* <View style={styles.signupContainer}>
              <Text style={styles.signupText}>Don't have an account?</Text>
              <TouchableOpacity onPress={() => navigation.navigate('Signup')}>
                <Text style={styles.signupLink}> Sign up</Text>
              </TouchableOpacity>
            </View> */}

            <View style={{ height: 100 }} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <CustomAlert
        visible={alertConfig.visible}
        type={alertConfig.type}
        message={alertConfig.message}
        onConfirm={() => {
          setAlertConfig({ ...alertConfig, visible: false });
          if (alertConfig.type === 'success') {
            navigation.reset({
              index: 0,
              routes: [{ name: 'Dashboard' }],
            });
          }
        }}
      />

      <CustomAlert
        visible={forgotAlertVisible}
        type="success"
        title="Forgot Password"
        message="Please contact the administrator to reset the password"
        onConfirm={() => setForgotAlertVisible(false)}
      />
    </SafeAreaView >
  );

};

export default LoginScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    // backgroundColor: "#f7f7f7ff",
    justifyContent: "center",
    backgroundColor: "rgb(0, 150, 136)",
  },

  wrapper: {
    flex: 1,
    // paddingHorizontal: 20,
  },

  card: {
    backgroundColor: "#f7f7f7ff",
    borderRadius: 25,
    padding: 10,
    height: "85%",
    // elevation: 10,
    // shadowColor:"#727272ff",
    marginTop: "35%",
  },
  tabletCard: {
    maxWidth: 500,
    width: "100%",
    alignSelf: "center",
    borderRadius: 20,
    elevation: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    padding: 40,
    height: undefined,
    marginTop: 0,
  },

  brandText: {
    fontSize: 28,
    fontFamily: "Poppins-Bold",
    color: "rgb(0, 150, 136)",
    textAlign: "center",
    marginBottom: 5,
  },
  welcomeText: {
    fontSize: 25,
    fontFamily: "Poppins-Medium",
  },

  loginTitle: {
    fontSize: 16,
    fontFamily: "Poppins-Bold",
    color: "rgb(0, 150, 136)",
    textAlign: "center",
    marginBottom: 30,
  },

  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 12,
    paddingHorizontal: 15,
    height: 48,
    marginBottom: 15,
  },
  logo: {
    width: 140,
    height: 80,
    alignSelf: "center",
  },


  input: {
    flex: 1,
    fontFamily: "Poppins-Regular",
    fontSize: 15,
    color: "#000",
    paddingVertical: 0,
    paddingTop: 0,
    paddingBottom: 0,
    height: '100%',
    includeFontPadding: false,
  },
  leftIcon: { marginRight: 8, },

  forgotText: {
    fontFamily: "Poppins-Medium",
    fontSize: 12,
    color: "rgb(0, 150, 136)",
  },

  loginButton: {
    backgroundColor: "rgb(0, 150, 136)",
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 15,
    marginBottom: 40,
  },

  loginText: {
    color: "#fff",
    fontSize: 16,
    fontFamily: "Poppins-Bold",
  },

  errmsg: {
    color: "red",
    textAlign: "center",
    marginTop: 15,
    fontFamily: "Poppins-Light",
  },

  disabledButton: {
    opacity: 0.7,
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
    fontFamily: 'Poppins-Regular',
  },
  signupLink: {
    fontSize: 14,
    color: 'rgb(0, 150, 136)',
    fontFamily: 'Poppins-Bold',
  },

});
