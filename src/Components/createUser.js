import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  useWindowDimensions
} from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Dropdown } from "react-native-element-dropdown";
import Icon from "react-native-vector-icons/MaterialIcons";
import Ionicons from "react-native-vector-icons/Ionicons";
import { fetchMaterialData, fetchGradeData, createStockOut, createSubmitRole, createUserSubmit } from "../Common/Networking";
import { ActivityIndicator } from 'react-native';
import CustomModal from "./CustomModal";

export default function createUser({ navigation }) {
  const { width } = useWindowDimensions();
  const isTablet = width > 768;

  const [loading, setLoading] = useState(false)
  const [empId, setEmpId] = useState("")
  const [empName, setEmpName] = useState("")
  const [firstName, setFirstName] = useState("")
  const [lastName, setLastName] = useState("")
  const [email, setEmail] = useState("")
  const [phnNumber, setPhnNumber] = useState("")
  const [altPhnNumber, setAltPhnNumber] = useState("")
  const [role, setRole] = useState("")
  const [alertConfig, setAlertConfig] = useState({ visible: false, type: "", message: "" });
  const [errors, setErrors] = useState({
    empId: "",
    empName: "",
    firstName: "",
    lastName: "",
    email: "",
    phnNumber: "",
    altPhnNumber: "",
    role: "",

  });

  const handleInputChange = (field, value, setter) => {
    setter(value);
    if (value !== "" && value !== undefined && value !== null) {
      setErrors(prev => ({ ...prev, [field]: "" }));
    }
  };

  const payload = {
    empID: empId,                    // "0049"
    employeeId: empId,               // same value again
    firstName: firstName,
    employeeName: empName,
    lastName: lastName,
    email: email,
    phoneNumber: phnNumber,
    alternatePhoneNumber: altPhnNumber,
    role: role,
  };



  const submitForm = async () => {

    let newErrors = {};
    let hasError = false;

    const validateField = (field, value) => {
      if (value === "" || value === undefined || value === null) {
        newErrors[field] = "*Required Field";
        hasError = true;
      } else {
        newErrors[field] = "";
      }
    };

    validateField("empId", empId);
    validateField("firstName", firstName);
    validateField("lastName", lastName);
    validateField("empName", empName);
    validateField("email", email);
    validateField("phnNumber", phnNumber);
    validateField("altPhnNumber", altPhnNumber);
    validateField("role", role);

    setErrors(prev => ({ ...prev, ...newErrors }));

    if (hasError) return;

    setLoading(true)
    try {
      const res = await createUserSubmit(payload)
      setLoading(false)
      setAlertConfig({ visible: true, type: "success", message: "User created successfully" });
      setEmpId("")
      setEmpName("")
      setFirstName("")
      setLastName("")
      setEmail("")
      setPhnNumber("")
      setAltPhnNumber("")
      setRole("")
    } catch (err) {
      setLoading(false);
      setAlertConfig({ visible: true, type: "error", message: "Failed to create user" });
    }
  };


  return (
    <View style={{ flex: 1, backgroundColor: "#fff" }}>

      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={26} color="#fff" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Create User</Text>

        <View style={styles.headerIcons}>
        </View>
      </View>

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0} style={{ flex: 1 }}>
        <ScrollView
          style={[isTablet && { backgroundColor: "#f5f5f5" }]}
          contentContainerStyle={[styles.container, isTablet && { paddingVertical: 20, backgroundColor: "#f5f5f5" }]}
          keyboardShouldPersistTaps="handled"
        >
          <View style={isTablet ? styles.tabletCard : { flex: 1 }}>



          <Text style={styles.label}>Employee ID</Text>
          <TextInput placeholderTextColor="#000"
            style={styles.input}
            value={empId}
            placeholder="Enter Employee ID"
            onChangeText={(val) => handleInputChange('empId', val, setEmpId)}
            disableFullscreenUI={true}
            cursorColor="rgb(0, 150, 136)"
          />
          {errors.empId ? <Text style={styles.err}>{errors.empId}</Text> : null}
          <Text style={styles.label}>First Name</Text>
          <TextInput placeholderTextColor="#000"
            style={styles.input}
            value={firstName}
            placeholder="Enter First Name"
            onChangeText={(val) => handleInputChange('firstName', val, setFirstName)}
            disableFullscreenUI={true}
            cursorColor="rgb(0, 150, 136)"
          />
          {errors.firstName ? <Text style={styles.err}>{errors.firstName}</Text> : null}
          <Text style={styles.label}>Last Name</Text>
          <TextInput placeholderTextColor="#000"
            style={styles.input}
            value={lastName}
            placeholder="Enter Last Name"
            onChangeText={(val) => handleInputChange('lastName', val, setLastName)}
            disableFullscreenUI={true}
            cursorColor="rgb(0, 150, 136)"
          />
          {errors.lastName ? <Text style={styles.err}>{errors.lastName}</Text> : null}
          <Text style={styles.label}>Employee Name</Text>
          <TextInput placeholderTextColor="#000"
            style={styles.input}
            value={empName}
            placeholder="Enter Employee Name"
            onChangeText={(val) => handleInputChange('empName', val, setEmpName)}
            disableFullscreenUI={true}
            cursorColor="rgb(0, 150, 136)"
          />
          {errors.empName ? <Text style={styles.err}>{errors.empName}</Text> : null}
          <Text style={styles.label}>Email</Text>
          <TextInput placeholderTextColor="#000"
            style={styles.input}
            value={email}
            placeholder="Enter Email"
            numberOfLines={1}
            onChangeText={(val) => handleInputChange('email', val, setEmail)}
            disableFullscreenUI={true}
            cursorColor="rgb(0, 150, 136)"
          />
          {errors.email ? <Text style={styles.err}>{errors.email}</Text> : null}
          <Text style={styles.label}>Phone Number</Text>
          <TextInput placeholderTextColor="#000"
            style={styles.input}
            value={phnNumber}
            placeholder="Enter Phone Number"
            onChangeText={(val) => handleInputChange('phnNumber', val, setPhnNumber)}
            disableFullscreenUI={true}
            cursorColor="rgb(0, 150, 136)"
          />
          {errors.phnNumber ? <Text style={styles.err}>{errors.phnNumber}</Text> : null}
          <Text style={styles.label}>Alternate Phone Number</Text>
          <TextInput placeholderTextColor="#000"
            style={styles.input}
            value={altPhnNumber}
            placeholder="Enter Alternate Phone Number"
            onChangeText={(val) => handleInputChange('altPhnNumber', val, setAltPhnNumber)}
            disableFullscreenUI={true}
            cursorColor="rgb(0, 150, 136)"
          />
          {errors.altPhnNumber ? <Text style={styles.err}>{errors.altPhnNumber}</Text> : null}
          <Text style={styles.label}>Role</Text>
          <TextInput placeholderTextColor="#000"
            style={styles.input}
            value={role}
            placeholder="Enter Role"
            onChangeText={(val) => handleInputChange('role', val, setRole)}
            disableFullscreenUI={true}
            cursorColor="rgb(0, 150, 136)"
          />
          {errors.role ? <Text style={styles.err}>{errors.role}</Text> : null}






          {/* SUBMIT */}
          <TouchableOpacity style={styles.submitBtn} onPress={submitForm}>
            {loading ? <Text style={styles.submitText}>Submit<ActivityIndicator style={styles.Loader} size="small" color="#fff" /></Text> : <Text style={styles.submitText}>Submit</Text>}
          </TouchableOpacity>
          <View style={{ height: 100 }} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <CustomModal
        visible={alertConfig.visible}
        type={alertConfig.type}
        message={alertConfig.message}
        onConfirm={() => setAlertConfig({ ...alertConfig, visible: false })}
      />
    </View>
  );
}

// ============================
// STYLES
// ============================
const styles = StyleSheet.create({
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
  headerTitle: {
    fontSize: 20,
    color: "#fff",
    fontFamily: "Poppins-Bold",
    // fontWeight: "600",
  },
  headerIcons: {
    flexDirection: "row",
    alignItems: "center",
  },

  container: {
    padding: 20,
    backgroundColor: "#fff",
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

  dateRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderColor: "#ccc",
    marginBottom: 20,
  },
  err: {
    color: "red",
    fontSize: 12,
    marginTop: -10,
    marginBottom: 10,
    marginLeft: 5,
    fontFamily: "Poppins-Light",
  },
  Loader: {
    marginTop: 20,
    marginLeft: 20,
  },

  dateText: {
    marginLeft: 10,
    fontSize: 16,
    // fontWeight: "500",
    fontFamily: "Poppins-Medium",
  },

  label: {
    marginBottom: 5,
    fontSize: 14,
    // fontWeight: "500",
    fontFamily: "Poppins-Medium",
    color: "#000",
  },

  input: {
    height: 45,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    paddingHorizontal: 10,
    backgroundColor: "#fff",
    fontFamily: "Poppins-Regular",
    marginBottom: 15,
    color: "#000",
  },

  dropdown: {
    height: 45,
    borderWidth: 1,
    borderRadius: 8,
    borderColor: "#ccc",
    paddingHorizontal: 10,
  },

  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 10,
  },

  col: {
    flex: 1,
  },

  submitBtn: {
    backgroundColor: "rgb(0, 150, 136)",
    paddingVertical: 15,
    borderRadius: 8,
    marginTop: 15,
    marginBottom: 40,
  },

  submitText: {
    color: "#fff",
    fontSize: 18,
    textAlign: "center",
    // fontWeight: "600",
    fontFamily: "Poppins-Bold",
  },
});
