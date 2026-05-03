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
import { fetchMaterialData, fetchGradeData, createStockOut, createSubmitRole } from "../Common/Networking";
import { ActivityIndicator } from 'react-native';
import CustomModal from './CustomModal';

export default function createRole({ navigation }) {
  const { width } = useWindowDimensions();
  const isTablet = width > 768;
  const [date, setDate] = useState(new Date());
  const [showPicker, setShowPicker] = useState(false);
  const [dcNumber, setDcNumber] = useState("")

  // Form States
  const [fromPlant, setFromPlant] = useState("");
  const [toSiteType, setToSiteType] = useState("");
  const [siteName, setSiteName] = useState(null);
  const [materialType, setMaterialType] = useState(null);
  const [grade, setGrade] = useState("");
  const [qty, setQty] = useState("");
  const [gross, setGross] = useState("");
  const [stockOutId, setStockOutId] = useState("")
  const [vehicleNo, setVehicleNo] = useState("");
  const [vehicleType, setVehicleType] = useState("");
  const [totalAmt, setTotalAmt] = useState("");
  const [advance, setAdvance] = useState("");
  const [materialList, setMaterialList] = useState([]);
  const [selectedSite, setSelectedSite] = useState("");
  const [gradeList, setGradeList] = useState([]);
  const [balanceamt, setBalanceAmt] = useState("");
  const [pickerMode, setPickerMode] = useState("date");
  const [transporter, setTransporter] = useState("")
  const [roleCode, setroleCode] = useState("")
  const [roleName, setroleName] = useState("")
  const [description, setDescription] = useState("")
  const [loading, setLoading] = useState(false);
  const [alertConfig, setAlertConfig] = useState({ visible: false, type: '', message: '' });
  const [errors, setErrors] = useState({
    roleCode: "",
    roleName: "",
    description: "",
  });



  useEffect(() => {
    const loadMaterials = async () => {
      const data = await fetchMaterialData();

      if (data && Array.isArray(data)) {
        const formatted = data.map(item => ({
          label: item.grade,     // what user sees
          value: item.grade,   // internal value
        }));
        setMaterialList(formatted);
      }

    };

    loadMaterials();
  }, []);

  useEffect(() => {
    if (!materialType) {
      setGradeList([]);
      setGrade("");
      return;
    }

    const loadGrades = async () => {
      const gradeData = await fetchGradeData(materialType);
      if (gradeData && Array.isArray(gradeData)) {
        const formatted = gradeData.map(item => ({
          label: item.grade,    // what user sees
          value: item.grade,    // actual grade value
        }));

        setGradeList(formatted);
      }
    };

    loadGrades();
  }, [materialType]);


  const submitForm = async () => {
    let isValid = true;
    let newErrors = { roleCode: "", roleName: "", description: "" };

    if (!roleCode) {
      newErrors.roleCode = "*Required field";
      isValid = false;
    }
    if (!roleName) {
      newErrors.roleName = "*Required field";
      isValid = false;
    }
    if (!description) {
      newErrors.description = "*Required field";
      isValid = false;
    }

    if (!isValid) {
      setErrors(newErrors);
      return;
    }

    const payload = {
      roleCode,
      roleName,
      roleDescription: description,
    };

    try {
      setLoading(true)
      const res = await createSubmitRole(payload);

      setAlertConfig({ visible: true, type: 'success', message: res.message || "Role created successfully" });
      setErrors({
        roleCode: "",
        roleName: "",
        description: "",
      })
      setLoading(false)
    } catch (error) {
      setLoading(false)
      setAlertConfig({ visible: true, type: 'error', message: error.message || "Something went wrong" });
    }

  };


  return (
    <View style={{ flex: 1, backgroundColor: "#fff" }}>

      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={26} color="#fff" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Create Role</Text>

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



          <Text style={styles.label}>Role Code</Text>
          <TextInput placeholderTextColor="#000"
            style={styles.input}
            value={roleCode}
            placeholder="Enter Role Code"
            onChangeText={(text) => {
              setroleCode(text);
              if (text) setErrors((prev) => ({ ...prev, roleCode: "" }));
            }}
            disableFullscreenUI={true}
            cursorColor="rgb(0, 150, 136)"
          />
          {!!errors.roleCode && <Text style={styles.err}>{errors.roleCode}</Text>}
          <Text style={styles.label}>Role Name</Text>
          <TextInput placeholderTextColor="#000"
            style={styles.input}
            value={roleName}
            placeholder="Enter Role Name"
            numberOfLines={1}
            onChangeText={(text) => {
              setroleName(text);
              if (text) setErrors((prev) => ({ ...prev, roleName: "" }));
            }}
            disableFullscreenUI={true}
            cursorColor="rgb(0, 150, 136)"
          />
          {!!errors.roleName && <Text style={styles.err}>{errors.roleName}</Text>}
          <Text style={styles.label}>Description</Text>
          <TextInput placeholderTextColor="#000"
            style={styles.input}
            value={description}
            placeholder="Enter Description"
            onChangeText={(text) => {
              setDescription(text);
              if (text) setErrors((prev) => ({ ...prev, description: "" }));
            }}
            disableFullscreenUI={true}
            cursorColor="rgb(0, 150, 136)"
          />
          {!!errors.description && <Text style={styles.err}>{errors.description}</Text>}






          {/* SUBMIT */}
          <TouchableOpacity style={styles.submitBtn} onPress={submitForm} disabled={loading}>
            {loading ? <Text style={styles.submitText}>Submit<ActivityIndicator style={styles.Loader} size="small" color="#fff" /></Text> : <Text style={styles.submitText}>Submit </Text>}
          </TouchableOpacity>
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
            navigation.goBack();
          }
        }}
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

  dateText: {
    marginLeft: 10,
    fontSize: 16,
    // fontWeight: "500",
    fontFamily: "Poppins-Light",
  },

  label: {
    marginBottom: 5,
    fontSize: 14,
    // fontWeight: "500",
    fontFamily: "Poppins-Medium",
    color: "#000",
  },
  Loader: {
    marginTop: 20,
    marginLeft: 20,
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
    fontFamily: "Poppins-Bold",
    // fontWeight: "600",
  },
});
