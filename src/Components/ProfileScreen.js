import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    useWindowDimensions
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useContextValue } from '../Common/Context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { attendanceHandler } from '../Common/Networking';

export default function ProfileScreen({ navigation }) {
    const { width } = useWindowDimensions();
    const isTablet = width > 768;
    const {
        getUsername,
        getEmail,
        getId,
        getRole,
        getPhone,
        accessToken,
        attendanceActive,
        sessionStartTime,
        sessionTimeIn,
        setGetUsername,
        setGetEmail,
        setGetId,
        setGetRole,
        setAccessToken,
        setAttendanceActive,
        setSessionStartTime,
        setSessionTimeIn,
    } = useContextValue();

    const username = getUsername || 'William Snoe';
    const email = getEmail || 'william@gmail.com';
    const employeeId = getId || 'EMP220';
    const role = getRole || 'Employee';
    const phone = getPhone || '+91 98765 43210';

    const formatTime = (date) => {
        const hours = String(date.getHours()).padStart(2, "0");
        const minutes = String(date.getMinutes()).padStart(2, "0");
        const seconds = String(date.getSeconds()).padStart(2, "0");
        return `${hours}:${minutes}:${seconds}`;
    };

    const formatTimer = (totalSeconds) => {
        const h = Math.floor(totalSeconds / 3600);
        const m = Math.floor((totalSeconds % 3600) / 60);
        const s = totalSeconds % 60;
        return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
    };

    const timeStringToMinutes = (timeStr) => {
        if (!timeStr) return 0;
        const [h, m] = timeStr.split(":").map(Number);
        return h * 60 + m;
    };

    const calculateStatus = (timeIn, timeOut) => {
        if (!timeIn || !timeOut) return "PRESENT";
        const timeInMin = timeStringToMinutes(timeIn);
        const timeOutMin = timeStringToMinutes(timeOut);
        const officeLateTime = 9 * 60 + 45; // 09:45
        const workingMinutes = timeOutMin - timeInMin;
        if (workingMinutes < 240) return "HALF_DAY";
        if (timeInMin > officeLateTime) return "LATE";
        return "PRESENT";
    };

    const handleLogout = async () => {
        // Submit attendance if active
        if (attendanceActive && sessionStartTime) {
            try {
                const now = new Date();
                const tOut = formatTime(now);
                const endTimeStamp = now.getTime();
                const totalSecs = Math.floor((endTimeStamp - sessionStartTime) / 1000);
                const durationStr = formatTimer(totalSecs);
                const calcStatus = calculateStatus(sessionTimeIn, tOut);

                const formatDate = () => {
                    const d = new Date();
                    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
                };

                const payload = {
                    empId: String(getId),
                    firstName: username.split(' ')[0] || "",
                    lastName: username.split(' ')[1] || "",
                    empName: getUsername,
                    role: getRole,
                    phone: getPhone,
                    email: getEmail,
                    attendanceDate: formatDate(),
                    timeIn: sessionTimeIn,
                    timeOut: tOut,
                    status: calcStatus,
                    location: "Logout Auto-Submit",
                    latitude: null,
                    longitude: null,
                    advance: "0",
                    fileType: "jpeg",
                    duration: durationStr,
                    fileData: "" // Empty on logout
                };

                await attendanceHandler(payload, getId);
            } catch (error) {
                console.error("Failed to auto-submit attendance on logout:", error);
            }
        }

        if (setGetUsername) setGetUsername('');
        if (setGetEmail) setGetEmail('');
        if (setGetId) setGetId('');
        if (setGetRole) setGetRole('');
        if (setAccessToken) setAccessToken('');

        // Clear Attendance Session
        if (setAttendanceActive) setAttendanceActive(false);
        if (setSessionStartTime) setSessionStartTime(null);
        if (setSessionTimeIn) setSessionTimeIn('');

        await AsyncStorage.removeItem('userSession');
        await AsyncStorage.removeItem('attendance_session');

        navigation.reset({
            index: 0,
            routes: [{ name: 'LoginScreen' }],
        });
    };

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView showsVerticalScrollIndicator={false}>

                {/* Header Background */}
                <View style={styles.topSection}>
                    <TouchableOpacity
                        style={styles.backButton}
                        onPress={() => navigation.goBack()}
                    >
                        <Ionicons name="arrow-back" size={24} color="#fff" />
                    </TouchableOpacity>
                </View>

                {/* Avatar */}
                <View style={styles.avatarWrapper}>
                    <View style={styles.avatar}>
                        <Text style={styles.avatarText}>
                            {username.charAt(0).toUpperCase()}
                        </Text>
                    </View>
                    <Text style={styles.username}>{username}</Text>
                </View>

                {/* Info Section */}
                <View style={[styles.infoSection, isTablet && styles.tabletInfoSection]}>

                    <View style={styles.infoRow}>
                        <Ionicons name="mail-outline" size={20} color="#009688" />
                        <Text style={styles.infoText}>{email}</Text>
                    </View>

                    <View style={styles.infoRow}>
                        <Ionicons name="call-outline" size={20} color="#009688" />
                        <Text style={styles.infoText}>{phone}</Text>
                    </View>

                    <View style={styles.infoRow}>
                        <Ionicons name="card-outline" size={20} color="#009688" />
                        <Text style={styles.infoText}>{employeeId}</Text>
                    </View>

                    <View style={styles.infoRow}>
                        <Ionicons name="briefcase-outline" size={20} color="#009688" />
                        <Text style={styles.infoText}>{role}</Text>
                    </View>

                </View>

                {/* Logout Button */}
                <TouchableOpacity style={[styles.logoutButton, isTablet && styles.tabletLogoutButton]} onPress={handleLogout}>
                    <Ionicons name="log-out-outline" size={18} color="#fff" />
                    <Text style={styles.logoutText}>  LOGOUT</Text>
                </TouchableOpacity>

            </ScrollView>
        </SafeAreaView>
    );
}

const PRIMARY = "#009688";

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f2f2f2',
    },

    topSection: {
        height: 150,
        backgroundColor: PRIMARY,
        // borderBottomLeftRadius: 30,
        // borderBottomRightRadius: 30,
    },

    backButton: {
        marginTop: 15,
        marginLeft: 15,
    },

    avatarWrapper: {
        alignItems: 'center',
        marginTop: -60,
    },

    avatar: {
        width: 120,
        height: 120,
        borderRadius: 60,
        backgroundColor: '#fff',
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 6,
    },

    avatarText: {
        fontSize: 48,
        fontFamily: 'Poppins-Bold',
        color: PRIMARY,
    },

    username: {
        marginTop: 10,
        fontSize: 22,
        fontFamily: 'Poppins-Bold',
        color: '#333',
    },

    infoSection: {
        backgroundColor: '#fff',
        marginTop: 30,
        marginHorizontal: 20,
        borderRadius: 15,
        padding: 20,
        elevation: 3,
    },

    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 18,
    },

    infoText: {
        marginLeft: 15,
        fontSize: 16,
        color: '#444',
        fontFamily: 'Poppins-Regular',
    },

    logoutButton: {
        flexDirection: 'row',
        backgroundColor: '#009688',
        marginHorizontal: 20,
        marginTop: 30,
        paddingVertical: 14,
        borderRadius: 25,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 40,
    },

    logoutText: {
        color: '#fff',
        fontSize: 16,
        fontFamily: 'Poppins-Bold',
    },
    tabletInfoSection: {
        maxWidth: 600,
        alignSelf: 'center',
        width: '100%',
    },
    tabletLogoutButton: {
        maxWidth: 600,
        alignSelf: 'center',
        width: '100%',
    },
});