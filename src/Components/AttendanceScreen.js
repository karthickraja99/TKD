import React, { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  Button,
  Alert,
  TextInput,
  ScrollView,
  PermissionsAndroid, Platform,
  KeyboardAvoidingView,
  useWindowDimensions
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Dropdown } from "react-native-element-dropdown";
import { launchCamera } from "react-native-image-picker";
import Icon from "react-native-vector-icons/Feather";
import { attendanceHandler, fetchEmployees } from "../Common/Networking";
import { useContextValue } from "../Common/Context";
import { ActivityIndicator } from 'react-native';
import Geolocation from "react-native-geolocation-service";
import Geocoder from "react-native-geocoding";
import CustomModal from "./CustomModal";
import AsyncStorage from '@react-native-async-storage/async-storage';


export default function AttendanceScreen({ navigation }) {
  const { width } = useWindowDimensions();
  const isTablet = width > 768;
  const {
    getUsername, setGetUsername,
    setGetPassword, getPassword,
    getId, setGetId,
    getRole, setGetRole,
    getEmail, accessToken,
    attendanceActive, setAttendanceActive,
    sessionStartTime, setSessionStartTime,
    sessionTimeIn, setSessionTimeIn
  } = useContextValue()
  const [date, setDate] = useState(new Date());
  const [showPicker, setShowPicker] = useState(false);

  const [attendanceType, setAttendanceType] = useState("Plant");
  const [selectedPlant, setSelectedPlant] = useState(null);
  const [selectedSite, setSelectedSite] = useState(null);
  const [photo, setPhoto] = useState(null);
  const [empId, setEmpId] = useState("");
  const [firstName, setFirstName] = useState(getUsername);
  const [lastName, setLastName] = useState("");
  const [empName, setEmpName] = useState("");
  const [role, setRole] = useState(getRole);
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState(getEmail);
  const [advance, setAdvance] = useState("");
  const [showTimeInPicker, setShowTimeInPicker] = useState(false);
  const [showTimeOutPicker, setShowTimeOutPicker] = useState(false);
  const [loading, setLoading] = useState(false)
  const [timeIn, setTimeIn] = useState(sessionTimeIn || "");
  const [timeOut, setTimeOut] = useState("");
  const [status, setStatus] = useState("");
  const [location, setLocation] = useState(null);
  const [address, setAddress] = useState("");
  const [Error, setError] = useState({
    empIdErr: "",
    fNameErr: "",
    lNameErr: "",
    eNameErr: "",
    roleErr: "",
    phoneErr: "",
    emailErr: "",
    timeInErr: "",
    timeOutErr: "",
    statusErr: "",
    locationError: "",
  })
  const [alertConfig, setAlertConfig] = useState({ visible: false, type: '', message: '' });
  const [timerSeconds, setTimerSeconds] = useState(0);
  const timerIntervalRef = useRef(null);

  const statusOptions = [
    { label: 'PRESENT', value: 'PRESENT' },
    { label: 'ABSENT', value: 'ABSENT' },
    { label: 'LATE', value: 'LATE' },
    { label: 'HALF_DAY', value: 'HALF_DAY' },
    { label: 'ON_LEAVE', value: 'ON_LEAVE' },
  ];


  const plantOptions = [
    { label: "Plant A", value: "Plant A" },
    { label: "Plant B", value: "Plant B" },
    { label: "Plant C", value: "Plant C" },
  ];

  const siteOptions = [
    { label: "Site A", value: "Site A" },
    { label: "Site B", value: "Site B" },
    { label: "Site C", value: "Site C" },
  ];

  useEffect(() => {
    const fetchEmpData = async () => {

      if (!accessToken || !getUsername) {
        return;
      }
      try {
        const data = await fetchEmployees(accessToken);

        // Ensure data is array (handle potential wrapper objects)
        const employees = Array.isArray(data) ? data : (data.employees || data.content || data.data || []);

        // Use getUsername (login username) vs emp.employeeName (employee list) for comparison
        const currentEmp = employees.find(emp => {
          const loginUser = getUsername?.trim().toLowerCase() || "";
          const apiUsername = emp.userName?.trim().toLowerCase() || "";
          const apiEmpName = emp.employeeName?.replace(/\s+/g, "").toLowerCase() || "";

          return apiUsername === loginUser || apiEmpName === loginUser;
        });

        if (currentEmp) {
          // Use employeeId specifically
          const fetchedEmpId = currentEmp.employeeId || "";
          setEmpId(String(fetchedEmpId));

          if (currentEmp.firstName) setFirstName(currentEmp.firstName);
          if (currentEmp.lastName) setLastName(currentEmp.lastName);
        }
      } catch (error) {
        console.error("AttendanceScreen fetchEmpData Error:", error);
      }
    };
    fetchEmpData();
  }, [accessToken, getUsername]);

  // useEffect(() => {
  //   if (getId) {
  //     setEmpId(String(getId)); // ensure it's a string for TextInput
  //   }
  // }, [getId]);
  useEffect(() => {
    getCurrentLocation();

    const loadSession = async () => {
      try {
        const savedSession = await AsyncStorage.getItem('attendance_session');
        if (savedSession) {
          const { active, startTime, tIn } = JSON.parse(savedSession);
          if (active) {
            setAttendanceActive(true);
            setSessionStartTime(startTime);
            setSessionTimeIn(tIn);
            setTimeIn(tIn);

            // Initial sync
            const now = Date.now();
            const elapsed = Math.floor((now - startTime) / 1000);
            setTimerSeconds(elapsed > 0 ? elapsed : 0);
          }
        } else {
          const now = new Date();
          const initialTime = formatTime(now);
          setTimeIn(initialTime);
          setSessionTimeIn(initialTime); // Keep context updated
        }
      } catch (e) {
        console.error("Failed to load attendance session", e);
      }
    };

    loadSession();
  }, []);

  useEffect(() => {
    if (attendanceActive && sessionStartTime) {
      if (!timerIntervalRef.current) {
        timerIntervalRef.current = setInterval(() => {
          const now = Date.now();
          const elapsed = Math.floor((now - sessionStartTime) / 1000);
          setTimerSeconds(elapsed > 0 ? elapsed : 0);
        }, 1000);
      }
    } else {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
        timerIntervalRef.current = null;
      }
      if (!attendanceActive) {
        setTimerSeconds(0);
      }
    }

    return () => {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
        timerIntervalRef.current = null;
      }
    };
  }, [attendanceActive, sessionStartTime]);

  const formatTimer = (totalSeconds) => {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  };

  const saveSession = async (active, startTime, tIn) => {
    try {
      const session = { active, startTime, tIn };
      await AsyncStorage.setItem('attendance_session', JSON.stringify(session));
    } catch (e) {
      console.error("Failed to save session", e);
    }
  };

  const clearSession = async () => {
    try {
      await AsyncStorage.removeItem('attendance_session');
    } catch (e) {
      console.error("Failed to clear session", e);
    }
  };
  useEffect(() => {
    if (getEmail) {
      setEmail(getEmail)
    }
  }, [getEmail])
  useEffect(() => {
    if (role) {
      setRole(getRole)
    }
  }, [getRole])
  useEffect(() => {
    setTimeOut("")
  }, [timeIn])
  useEffect(() => {
    setFirstName(getUsername)
  }, [getUsername])
  useEffect(() => {
    if (timeIn && timeOut) {
      const autoStatus = calculateStatus(timeIn, timeOut);
      setStatus(autoStatus);
    } else {
      setStatus("");
    }
  }, [timeIn, timeOut]);

  const formatTime = (date) => {
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");
    const seconds = String(date.getSeconds()).padStart(2, "0");
    return `${hours}:${minutes}:${seconds}`;
  };

  const openCamera = () => {
    launchCamera(
      {
        mediaType: "photo",
        cameraType: "back",
        includeBase64: true,   // ⭐ MUST
        quality: 0.3,
        maxWidth: 800,
        maxHeight: 800,
      },
      (res) => {
        if (res.didCancel) return;

        if (res.assets && res.assets.length > 0) {
          setPhoto(res.assets[0]); // store full object
        }
      }
    );
  };

  const requestLocationPermission = async () => {
    if (Platform.OS === "android") {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        {
          title: "Location Permission",
          message: "This app needs access to your location",
          buttonNeutral: "Ask Me Later",
          buttonNegative: "Cancel",
          buttonPositive: "OK"
        }
      );
      return granted === PermissionsAndroid.RESULTS.GRANTED;
    }
    return true; // iOS automatically asks
  };

  const getAddressFromCoords = async (lat, lng) => {
    try {
      const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`;
      const response = await fetch(url, {
        headers: {
          "User-Agent": "your-app-name" // required by Nominatim
        }
      });

      const data = await response.json();

      if (data && data.address) {
        const area =
          data.address.suburb ||
          data.address.neighbourhood ||
          data.address.city_district ||
          data.address.city ||
          data.address.town;
        const finalAddress = `${area || ""}${area && data.address.state ? ", " : ""}${data.address.state || ""}`;

        setAddress(finalAddress || data.display_name);
      } else {
        setAddress("Location not found");
      }
    } catch (error) {
      setAddress("Unable to fetch address");
    }
  };



  const getCurrentLocation = async () => {
    const hasPermission = await requestLocationPermission();
    if (!hasPermission) {
      setAlertConfig({ visible: true, type: 'error', message: "Location permission is required" });
      return;
    }

    setLoading(true);

    Geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        setLocation({ latitude, longitude });

        await getAddressFromCoords(latitude, longitude);

        setLoading(false);
      },
      (error) => {
        setAddress("Unable to fetch location");
        setLoading(false);
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
    );

  };


  const timeStringToMinutes = (timeStr) => {
    if (!timeStr) return 0;
    const [h, m] = timeStr.split(":").map(Number);
    return h * 60 + m;
  };

  const calculateStatus = (timeIn, timeOut) => {
    if (!timeIn || !timeOut) return "";

    const timeInMin = timeStringToMinutes(timeIn);
    const timeOutMin = timeStringToMinutes(timeOut);

    const officeLateTime = 9 * 60 + 45; // 09:45
    const workingMinutes = timeOutMin - timeInMin;

    // Less than 4 hours → HALF DAY
    // if (workingMinutes < 240) {
    //   return "HALF_DAY";
    // }

    // After 09:45 → LATE
    if (timeInMin > officeLateTime) {
      return "LATE";
    }

    return "PRESENT";
  };


  const handleStartShift = () => {
    if (!empId) {
      setAlertConfig({ visible: true, type: 'error', message: "Employee ID is required" });
      return;
    }

    if (!location || !address || address === "Location not found" || address === "Unable to fetch location" || address === "Unable to fetch address") {
      setAlertConfig({ visible: true, type: 'error', message: "Current Location is required" });
      return;
    }

    const now = new Date();
    const tIn = formatTime(now);
    const startTimeStamp = now.getTime();

    setTimeIn(tIn);
    setSessionStartTime(startTimeStamp);
    setSessionTimeIn(tIn);
    setAttendanceActive(true);

    saveSession(true, startTimeStamp, tIn);
  };

  const handleSubmit = async () => {
    if (!attendanceActive) {
      handleStartShift();
      return;
    }

    if (!location || !address || address === "Location not found" || address === "Unable to fetch location" || address === "Unable to fetch address") {
      setAlertConfig({ visible: true, type: 'error', message: "Current Location is required" });
      return;
    }

    if (!photo) {
      setAlertConfig({ visible: true, type: 'error', message: "Please upload a photo to end attendance" });
      return;
    }

    // End Shift Logic
    const now = new Date();
    const tOut = formatTime(now);
    const endTimeStamp = now.getTime();
    setTimeOut(tOut);

    const totalSecs = Math.floor((endTimeStamp - sessionStartTime) / 1000);
    const durationStr = formatTimer(totalSecs);

    const calcStatus = calculateStatus(timeIn, tOut);
    setStatus(calcStatus);

    const formatDate = () => {
      const d = new Date();
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, "0");
      const day = String(d.getDate()).padStart(2, "0");
      return `${year}-${month}-${day}`;
    };

    const payload = {
      empId: String(empId),
      firstName: firstName,
      lastName: lastName,
      empName: getUsername,
      role: role,
      phone: phone,
      email: email,
      attendanceDate: formatDate(),
      timeIn: timeIn,
      timeOut: tOut,
      status: calcStatus || "PRESENT",
      location: address || "",
      latitude: location?.latitude || null,
      longitude: location?.longitude || null,
      advance: advance || "0",
      fileType: "jpeg",
      duration: durationStr,
      fileData: photo?.base64 || ""
    };

    const payloads = {
      photo: photo?.base64 || "",
    };

    setLoading(true);

    try {
      await attendanceHandler(payload, getId);
      setAlertConfig({ visible: true, type: 'success', message: `Attendance submitted!\nDuration: ${durationStr}` });

      // Reset everything
      setAttendanceActive(false);
      setSessionStartTime(null);
      setSessionTimeIn("");
      setTimeOut("");
      setStatus("");
      setTimerSeconds(0);
      clearSession();
      setLoading(false);
    } catch (err) {
      setLoading(false);
      setAlertConfig({ visible: true, type: 'error', message: err.message || "Failed to submit attendance" });
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-left" size={22} color="#fff" />
        </TouchableOpacity>

        <Text style={styles.title}>User Attendance</Text>

        <View style={styles.rightIcons}>
        </View>
      </View>
      {/* DATE & TIME ROW */}
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0} style={{ flex: 1 }}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={isTablet ? { paddingVertical: 20 } : {}}>
          <View style={[styles.cotainer2, isTablet && styles.tabletCard]}>
            <TouchableOpacity
              style={styles.dateRow}
              onPress={() => setShowPicker(true)}
            >

              <Text style={styles.dateText}>
                <Icon name="calendar" size={20} /> {date.toDateString()}
              </Text>
            </TouchableOpacity>

            {attendanceActive && (
              <View style={styles.timerContainer}>
                <Text style={styles.timerLabel}>Work Timer</Text>
                <Text style={styles.timerText}>
                  {formatTimer(timerSeconds)}
                </Text>
              </View>
            )}

            {/* {showPicker && (
            <DateTimePicker
              value={date}
              mode="date"        // 👈 DATE ONLY
              display="default"
              onChange={(event, selectedDate) => {
                setShowPicker(false);
                if (selectedDate) {
                  setDate(selectedDate);
                }
              }}
            />
          )} */}

            <Text style={styles.label}>Employee ID</Text>
            <TextInput placeholderTextColor="#000"
              placeholder="Employee ID"
              style={styles.input}
              value={empId}
              editable={false}
              numberOfLines={1}
              disableFullscreenUI={true}
              cursorColor="rgb(0, 150, 136)"
            />
            {Error.empIdErr != "" && <Text style={styles.err}>{Error.empIdErr}</Text>}
            <Text style={styles.label}>Employee Name</Text>
            <TextInput placeholderTextColor="#000"
              placeholder="Employee Name"
              style={styles.input}
              value={getUsername}
              editable={false}
              disableFullscreenUI={true}
              cursorColor="rgb(0, 150, 136)"
            />
            {Error.fNameErr != "" && <Text style={styles.err}>{Error.fNameErr}</Text>}
            <View style={styles.row}>

              {/* <View style={styles.col}>
              <Text style={styles.label}>Time In</Text>

              <TouchableOpacity
                style={styles.input}
                onPress={() => setShowTimeInPicker(true)}
              >
                <Text style={{ color: timeIn ? "#000" : "#999", marginTop: "10%" }}>
                  {timeIn || "Select Time In"}
                </Text>
              </TouchableOpacity>

              {showTimeInPicker && (
                <DateTimePicker
                  value={new Date()}
                  mode="time"
                  is24Hour={true}
                  display="default"
                  onChange={(event, selectedDate) => {
                    setShowTimeInPicker(false);
                    if (selectedDate) {
                      setTimeIn(formatTime(selectedDate));
                    }
                  }}
                />
              )}
              {Error.timeInErr!=""&&<Text style={styles.err}>{Error.timeInErr}</Text>}
            </View> */}
              <View style={styles.col}>
                <Text style={styles.label}>Time In</Text>

                <TouchableOpacity
                  style={[styles.input, { flexDirection: "row", alignItems: "center" }]}
                  onPress={() => {
                    if (!attendanceActive) {
                      const now = new Date();
                      const tIn = formatTime(now);
                      setTimeIn(tIn);
                      setSessionTimeIn(tIn);
                    }
                  }}
                  disabled={attendanceActive}
                >
                  <Icon
                    name="clock"
                    size={20}
                    color="rgb(0, 150, 136)"
                    style={{ marginRight: 8 }}
                  />

                  <Text style={{ color: "#a7a7a7ff" }} numberOfLines={1} ellipsizeMode="tail">
                    {timeIn || "Select Time In"}
                  </Text>
                </TouchableOpacity>

                {showTimeInPicker && (
                  <DateTimePicker
                    value={new Date()}
                    mode="time"
                    is24Hour={true}
                    display="default"
                    onChange={(event, selectedDate) => {
                      setShowTimeInPicker(false);
                      if (selectedDate) {
                        setTimeIn(formatTime(selectedDate));
                      }
                    }}
                  />
                )}

                {Error.timeInErr !== "" && <Text style={styles.err}>{Error.timeInErr}</Text>}
              </View>
              <View style={styles.col}>
                <Text style={styles.label}>Time Out</Text>

                <TouchableOpacity
                  style={[styles.input, { flexDirection: "row", alignItems: "center", opacity: 0.7 }]}
                  onPress={() => { }}
                  disabled={true}
                >
                  <Icon
                    name="clock"
                    size={20}
                    color="rgb(0, 150, 136)"
                    style={{ marginRight: 8 }}
                  />

                  <Text style={{ color: timeOut ? "#000" : "#a7a7a7ff", fontFamily: "Poppins-Regular" }} numberOfLines={1} ellipsizeMode="tail">
                    {timeOut || "Select Time Out"}
                  </Text>
                </TouchableOpacity>


                {showTimeOutPicker && (
                  <DateTimePicker
                    value={new Date()}
                    mode="time"
                    is24Hour={true}
                    display="default"
                    // onChange={(event, selectedDate) => {
                    //   setShowTimeOutPicker(false);
                    //   if (selectedDate) {
                    //     setTimeOut(formatTime(selectedDate));
                    //   }
                    // }}
                    onChange={(event, selectedDate) => {
                      setShowTimeOutPicker(false);

                      if (selectedDate) {
                        const [h, m, s] = timeIn.split(":");

                        const timeInDate = new Date();
                        timeInDate.setHours(h, m, s || 0, 0);

                        if (selectedDate < timeInDate) {
                          setAlertConfig({ visible: true, type: 'error', message: "Time Out cannot be earlier than Time In" });
                          return;
                        }

                        setTimeOut(formatTime(selectedDate));
                        setError((prev) => ({ ...prev, timeOutErr: "" }));
                      }
                    }}
                  />
                )}
                {Error.timeOutErr != "" && <Text style={styles.err}>{Error.timeOutErr}</Text>}
              </View>
            </View>
            <Text style={styles.label}>Status</Text>

            <View style={[styles.input, { justifyContent: "center" }]}>
              <Text style={{ fontFamily: "Poppins-Regular", color: "#a7a7a7ff" }} numberOfLines={1} ellipsizeMode="tail">
                {status || "Auto calculated"}
              </Text>
            </View>


            {/* <Dropdown
            style={styles.dropdown}
            data={statusOptions}
            labelField="label"
            valueField="value"
            placeholder="Select Status"
            value={status}
            onChange={(item) => setStatus(item.value)}

            placeholderStyle={styles.dropdownText}
            selectedTextStyle={styles.dropdownText}
            itemTextStyle={styles.dropdownItemText}
          /> */}
            {/* {"09:45:00"<timeIn?"Late":"18:00:00">timeOut?"Halfday":""} */}
            {/* {Error.statusErr!=""&&<Text style={styles.err}>{Error.statusErr}</Text>} */}
            {/* {Error.statusErr != "" ? <Text style={styles.err}>{Error.statusErr}</Text> : <Text></Text>} */}

            <Text style={styles.label}>Current Location</Text>

            <TouchableOpacity style={styles.input} onPress={getCurrentLocation}>
              <Text style={{ marginTop: 10, color: "#000", fontFamily: "Poppins-Regular" }} numberOfLines={1} ellipsizeMode="tail">
                {address
                  ? address
                  : location
                    ? `Lat: ${location.latitude.toFixed(6)}, Lng: ${location.longitude.toFixed(6)}`
                    : "Tap to fetch location"}
              </Text>
            </TouchableOpacity>

            {/* {locationError !== "" && <Text style={styles.err}>{locationError}</Text>} */}


            {/* UPLOAD PHOTO */}
            <Text style={styles.label}>Upload Photo</Text>
            <TouchableOpacity style={styles.photoBox} onPress={openCamera}>
              {photo ? (
                <Image source={{ uri: photo.uri }} style={styles.capturedImage} />
              ) : (
                <Text style={styles.captureText}>📷 Capture Photo</Text>
              )}
            </TouchableOpacity>

            {/* SUBMIT BUTTON */}
            {/* <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit}>
              {loading ? <Text style={styles.submitText}>Submit<ActivityIndicator style={styles.Loader} size="small" color="#fff" /></Text> : <Text style={styles.submitText}>Submit</Text>}
            </TouchableOpacity> */}
            <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit}>
              {loading ? (
                <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "center" }}>
                  <Text style={styles.submitText}>{attendanceActive ? "Ending Shift..." : "Starting Shift..."}</Text>
                  <ActivityIndicator style={styles.Loader} size="small" color="#fff" />
                </View>
              ) : (
                <Text style={styles.submitText}>{attendanceActive ? "End Attendance" : "Start Attendance"}</Text>
              )}
            </TouchableOpacity>
            <View style={{ height: 10 }} />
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
            navigation.goBack();
          }
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    // padding: 20,
    backgroundColor: "#fff",
  },
  // header: {
  //   backgroundColor: "rgb(0, 150, 136)",
  //   height: 70,
  //   paddingHorizontal: 20,
  //   flexDirection: "row",
  //   alignItems: "center",
  //   justifyContent: "space-between",
  // },
  dropdownText: {
    fontFamily: "Poppins-Regular",
    fontSize: 14,
    color: "#333",
  },

  dropdownItemText: {
    fontFamily: "Poppins-Regular",
    fontSize: 14,
    color: "#000",
    paddingVertical: 0,
    marginVertical: 0,
    lineHeight: 15,
  },
  header: {
    height: 50,
    backgroundColor: "rgb(0, 150, 136)",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 15,
    justifyContent: "space-between",
    // marginTop:10,
    // paddingTop: 20,
  },
  cotainer2: {
    padding: 20,
  },
  tabletCard: {
    backgroundColor: "#fff",
    borderRadius: 15,
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    maxWidth: 800,
    width: "95%",
    alignSelf: "center",
    padding: 30,
  },

  title: {
    fontSize: 20,
    color: "#fff",
    // fontWeight: "600",
    fontFamily: "Poppins-Bold",
  },

  rightIcons: {
    flexDirection: "row",
    alignItems: "center",
  },

  dateRow: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderColor: "#ccc",
    marginBottom: 20,
  },
  err: {
    color: "red",
    fontSize: 12,
    marginTop: -10,
    marginBottom: 5,
    marginLeft: 5,
    fontFamily: "Poppins-Light",
  },

  dateText: {
    fontSize: 16,
    // fontWeight: "500",
    fontFamily: "Poppins-Regular",
    color: "#000",
  },

  radioContainer: {
    flexDirection: "row",
    marginTop: 20,
    marginBottom: 10,
  },

  radioItem: {
    flexDirection: "row",
    alignItems: "center",
    marginRight: 30,
  },

  radioCircle: {
    width: 18,
    height: 18,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "rgb(0, 150, 136)",
    marginRight: 8,
  },

  selectedRadio: {
    backgroundColor: "rgb(0, 150, 136)",
  },

  radioLabel: {
    fontSize: 16,
  },
  Loader: {
    // marginTop: 20,
    marginLeft: 10,
    marginBottom: 5,
  },

  label: {
    // marginBottom: 5,
    fontSize: 14,
    // fontWeight: "500",
    fontFamily: "Poppins-Regular",
    color: "#000",
  },

  dropdown: {
    height: 40,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    borderColor: "#ccc",
    marginBottom: 12,
  },

  photoBox: {
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: "rgb(0, 150, 136)",
    height: 180,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 10,
    marginTop: 10,
  },

  captureText: {
    fontSize: 16,
    color: "#333",
  },

  capturedImage: {
    width: "100%",
    height: "100%",
    borderRadius: 10,
  },

  submitBtn: {
    backgroundColor: "rgb(0, 150, 136)",
    height: 50,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 15,
    marginBottom: 40,
  },

  submitText: {
    fontSize: 18,
    color: "#fff",
    // fontWeight: "600",
    fontFamily: "Poppins-Bold",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    height: 40,
    paddingHorizontal: 10,
    marginBottom: 12,
    fontFamily: "Poppins-Regular",
    includeFontPadding: false,
    color: "#000"
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 10,
  },

  col: {
    flex: 1,
  },
  timerContainer: {
    backgroundColor: "#f0fdf4",
    padding: 15,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "rgb(0, 150, 136)",
    alignItems: "center",
    marginBottom: 20,
  },
  timerLabel: {
    fontSize: 12,
    color: "rgb(0, 150, 136)",
    fontFamily: "Poppins-Regular",
    textTransform: "uppercase",
    marginBottom: 5,
  },
  timerText: {
    fontSize: 28,
    color: "#000",
    fontFamily: "Poppins-Bold",
  },
});
