import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  useWindowDimensions
} from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Dropdown } from "react-native-element-dropdown";
import Icon from "react-native-vector-icons/Feather";
import { PayAdvanceHandler } from "../Common/Networking"
import { ActivityIndicator } from 'react-native';
import CustomModal from "./CustomModal";

export default function PayAdvanceScreen({ navigation }) {
  const { width } = useWindowDimensions();
  const isTablet = width > 768;
  const [date, setDate] = useState(new Date());
  const [showPicker, setShowPicker] = useState(false);
  const [advId, setAdvId] = useState(0)
  const [supvrName, setSupvrName] = useState("")
  const [modetrsc, setModetrsc] = useState("")
  const [trscId, setTrscId] = useState("")
  const [cmnts, setCmnts] = useState("")
  const [amnt, setAmnt] = useState(0)
  const [pickerMode, setPickerMode] = useState("date");
  const [loader, setLoader] = useState(false);
  const [alertConfig, setAlertConfig] = useState({ visible: false, type: '', message: '' });
  const [errors, setErrors] = useState({
    advId: "",
    supvrName: "",
    modetrsc: "",
    trscId: "",
    cmnts: "",
    amnt: "",
  })

  const siteList = [
    { label: "Site A", value: "Site A" },
    { label: "Site B", value: "Site B" },
    { label: "Site C", value: "Site C" },
  ];

  const payload = {
    advanceId: Number(advId),              // 47
    supervisorName: supvrName,              // "Jhon"
    modeOfTranscation: modetrsc,            // "UPI"
    transcationId: trscId,                  // "UPI2020"
    comments: cmnts,                        // "Advance Paid"
    dateOfTranscation: date.toISOString(), // "2026-01-03T05:18:39.179Z"
    amount: Number(amnt),                   // 1000
  };
  const handleSubmit = async () => {
    let isValid = true;
    let newErrors = { advId: "", supvrName: "", modetrsc: "", trscId: "", cmnts: "", amnt: "" };

    if (!advId) {
      newErrors.advId = "*Required field";
      isValid = false;
    }
    if (!supvrName) {
      newErrors.supvrName = "*Required field";
      isValid = false;
    }
    if (!modetrsc) {
      newErrors.modetrsc = "*Required field";
      isValid = false;
    }
    if (!trscId) {
      newErrors.trscId = "*Required field";
      isValid = false;
    }
    if (!cmnts) {
      newErrors.cmnts = "*Required field";
      isValid = false;
    }
    if (!amnt) {
      newErrors.amnt = "*Required field";
      isValid = false;
    }

    if (!isValid) {
      setErrors(newErrors);
      return;
    }
    setLoader(true)
    try {
      const res = await PayAdvanceHandler(payload)
      setLoader(false)
      setAlertConfig({ visible: true, type: 'success', message: res.message || "Advance paid successfully" });
      setAdvId("")
      setSupvrName("")
      setModetrsc("")
      setTrscId("")
      setCmnts("")
      setAmnt("")
    } catch (err) {
      setLoader(false);
      setAlertConfig({ visible: true, type: 'error', message: err.message || "Failed to submit" });
    }
  };

  return (
    <SafeAreaProvider style={{ flex: 1, backgroundColor: "#fff" }}>

      {/* 🔒 FIXED HEADER (NO SCROLL) */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-left" size={22} color="#fff" />
        </TouchableOpacity>

        <Text style={styles.title}>Pay Advance</Text>

        <View style={styles.rightIcons}>
        </View>
      </View>

      {/* 🔽 SCROLLABLE CONTENT */}
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0} style={{ flex: 1 }}>
        <ScrollView
          style={[isTablet && { backgroundColor: "#f5f5f5" }]}
          contentContainerStyle={[isTablet ? { paddingVertical: 20, backgroundColor: "#f5f5f5" } : { padding: 20 }]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={isTablet ? styles.tabletCard : { flex: 1 }}>

          {/* DATE + TIME PICKER */}
          <TouchableOpacity
            style={styles.dateRow}
            onPress={() => {
              setShowPicker(true);
              setPickerMode("date");
            }}
          >
            <Text style={styles.dateText} numberOfLines={1} ellipsizeMode="tail">
              {date.toDateString()} {date.toLocaleTimeString()}
            </Text>
          </TouchableOpacity>

          {/* {showPicker && (
        <DateTimePicker
          value={date}
          mode="datetime"
          display="default"
          onChange={(event, selected) => {
            setShowPicker(false);
            if (selected) setDate(selected);
          }}
        />
      )} */}
          {showPicker && (
            <DateTimePicker
              value={date}
              mode={pickerMode}
              display="default"
              onChange={(event, selectedDate) => {
                if (event?.type === "dismissed") {
                  setShowPicker(false);
                  return;
                }

                if (selectedDate) {
                  if (pickerMode === "date") {
                    // Keep date, open time picker
                    const newDate = new Date(date);
                    newDate.setFullYear(
                      selectedDate.getFullYear(),
                      selectedDate.getMonth(),
                      selectedDate.getDate()
                    );
                    setDate(newDate);
                    setPickerMode("time");
                  } else {
                    // Set time & close picker
                    const newDate = new Date(date);
                    newDate.setHours(
                      selectedDate.getHours(),
                      selectedDate.getMinutes()
                    );
                    setDate(newDate);
                    setShowPicker(false);

                  }
                }
              }}
            />
          )}

          <Text style={styles.label}>Advance ID</Text>
          <TextInput placeholderTextColor="#000"
            style={styles.input}
            placeholder="Advance ID"
            value={typeof advId === 'string' ? advId : String(advId)}
            onChangeText={(text) => {
              const onlyNumbers = text.replace(/[^0-9]/g, "");
              setAdvId(onlyNumbers);
              if (onlyNumbers) setErrors((prev) => ({ ...prev, advId: "" }));
            }}
            keyboardType="numeric"
            disableFullscreenUI={true}
            cursorColor="rgb(0, 150, 136)"
          />
          {!!errors.advId && <Text style={styles.err}>{errors.advId}</Text>}

          <Text style={styles.label}>Supervisor Name</Text>
          <TextInput placeholderTextColor="#000"
            style={styles.input}
            placeholder="Supervisor Name"
            value={supvrName}
            editable={false}
            disableFullscreenUI={true}
            cursorColor="rgb(0, 150, 136)"
          />
          {!!errors.supvrName && <Text style={styles.err}>{errors.supvrName}</Text>}

          <Text style={styles.label}>Mode of Transaction</Text>
          <TextInput placeholderTextColor="#000"
            style={styles.input}
            placeholder="Mode of Transaction"
            value={modetrsc}
            onChangeText={(text) => {
              setModetrsc(text);
              if (text) setErrors((prev) => ({ ...prev, modetrsc: "" }));
            }}
            disableFullscreenUI={true}
            cursorColor="rgb(0, 150, 136)"
          />
          {!!errors.modetrsc && <Text style={styles.err}>{errors.modetrsc}</Text>}

          <Text style={styles.label}>Transaction ID</Text>
          <TextInput placeholderTextColor="#000"
            style={styles.input}
            placeholder="Transaction ID"
            value={trscId}
            onChangeText={(text) => {
              setTrscId(text);
              if (text) setErrors((prev) => ({ ...prev, trscId: "" }));
            }}
            disableFullscreenUI={true}
            cursorColor="rgb(0, 150, 136)"
          />
          {!!errors.trscId && <Text style={styles.err}>{errors.trscId}</Text>}

          <Text style={styles.label}>Amount</Text>
          <TextInput placeholderTextColor="#000"
            style={styles.input}
            placeholder="Amount"
            value={typeof amnt === 'string' ? amnt : String(amnt)}
            onChangeText={(text) => {
              const onlyNumbers = text.replace(/[^0-9]/g, "");
              setAmnt(onlyNumbers);
              if (onlyNumbers) setErrors((prev) => ({ ...prev, amnt: "" }));
            }}
            keyboardType="numeric"
            disableFullscreenUI={true}
            cursorColor="rgb(0, 150, 136)"
          />
          {!!errors.amnt && <Text style={styles.err}>{errors.amnt}</Text>}

          <Text style={styles.label}>Comments</Text>
          <TextInput placeholderTextColor="#000"
            style={styles.input}
            placeholder="Comments"
            value={cmnts}
            onChangeText={(text) => {
              setCmnts(text);
              if (text) setErrors((prev) => ({ ...prev, cmnts: "" }));
            }}
            disableFullscreenUI={true}
            cursorColor="rgb(0, 150, 136)"
          />
          {!!errors.cmnts && <Text style={styles.err}>{errors.cmnts}</Text>}

          {/* SUBMIT */}
          <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit}>
            {loader ? <Text style={styles.submitText}>Submit<ActivityIndicator style={styles.Loader} size="small" color="#fff" /></Text> : <Text style={styles.submitText}>Submit</Text>}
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
    </SafeAreaProvider>
  );


  // return (
  //   <ScrollView style={styles.container}>
  //     {/* DATE + TIME PICKER */}
  //           <View style={styles.header}>
  //             <TouchableOpacity onPress={() => navigation.goBack()}>
  //               <Icon name="arrow-left" size={22} color="#fff" />
  //             </TouchableOpacity>

  //             <Text style={styles.title}>Pay Advance</Text>

  //             <View style={styles.rightIcons}>
  //               <Icon name="bell" size={22} color="#fff" style={{ marginRight: 15 }} />
  //               <Icon name="settings" size={22} color="#fff" />
  //             </View>
  //           </View>
  //           <View style={{padding:20}}>
  //     <TouchableOpacity
  //       style={styles.dateRow}
  //       onPress={() => setShowPicker(true)}
  //     >
  //       <Text style={styles.dateText}>
  //         {date.toDateString()}   {date.toLocaleTimeString()}
  //       </Text>
  //     </TouchableOpacity>

  //     {showPicker && (
  //       <DateTimePicker
  //         value={date}
  //         mode="datetime"
  //         display="default"
  //         onChange={(event, selected) => {
  //           setShowPicker(false);
  //           if (selected) setDate(selected);
  //         }}
  //       />
  //     )}


  //     <Text style={styles.label}>Advance ID</Text>
  //     <TextInput
  //       style={styles.input}
  //       placeholder="Advance ID"
  //       value={advId}
  //       onChangeText={setAdvId}
  //     />
  //     {errors.stockOutId && <Text style={styles.err}>{errors.advId}</Text>}
  //     {/* Employee Name */}
  //     <Text style={styles.label}>Supervisor Name</Text>
  //     <TextInput
  //       style={styles.input}
  //       placeholder="Supervisor Name"
  //       value={supvrName}
  //       onChangeText={setSupvrName}
  //     />
  //     {errors.stockOutId && <Text style={styles.err}>{errors.supvrName}</Text>}
  //     <Text style={styles.label}>Mode of Transacction</Text>
  //     <TextInput
  //       style={styles.input}
  //       placeholder="Mode of Transacction"
  //       value={modetrsc}
  //       onChangeText={setModetrsc}
  //     />
  //     {errors.stockOutId && <Text style={styles.err}>{errors.modetrsc}</Text>}
  //     <Text style={styles.label}>Transaction ID</Text>
  //     <TextInput
  //       style={styles.input}
  //       placeholder="Transaction ID"
  //       value={trscId}
  //       onChangeText={setTrscId}
  //     />
  //     {errors.stockOutId && <Text style={styles.err}>{errors.trscId}</Text>}
  //     <Text style={styles.label}>Amount</Text>
  //     <TextInput
  //       style={styles.input}
  //       placeholder="Amount"
  //       value={amnt}
  //       onChangeText={setAmnt}
  //     />
  //     {errors.stockOutId && <Text style={styles.err}>{errors.amnt}</Text>}
  //     <Text style={styles.label}>Comments</Text>
  //     <TextInput
  //       style={styles.input}
  //       placeholder="Comments"
  //       value={cmnts}
  //       onChangeText={setCmnts}
  //     />
  //     {errors.stockOutId && <Text style={styles.err}>{errors.cmnts}</Text>}
  //     {/* Submit Button */}
  //     <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit}>
  //       <Text style={styles.submitText}>Submit</Text>
  //     </TouchableOpacity>
  //     </View>
  //   </ScrollView>
  // );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  //   header: {
  //   backgroundColor: "rgb(0, 150, 136)",
  //   height: 70,
  //   paddingHorizontal: 10,
  //   flexDirection: "row",
  //   alignItems: "center",
  //   justifyContent: "space-between",
  // },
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
  Loader: {
    marginTop: 20,
    marginLeft: 20,
  },
  err: {
    color: "red",
    fontSize: 12,
    marginTop: -10,
    marginBottom: 10,
    marginLeft: 5,
    fontFamily: "Poppins-Light",
  },

  dateRow: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderColor: "#ccc",
    marginBottom: 20,
  },

  dateText: {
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

  dropdown: {
    height: 50,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    paddingHorizontal: 10,
  },

  input: {
    height: 50,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    paddingHorizontal: 10,
    backgroundColor: "#fff",
    fontFamily: "Poppins-Regular",
    marginBottom: 15,
    color: "#000",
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
    textAlign: "center",
    fontSize: 18,
    // fontWeight: "600",
    fontFamily: "Poppins-Bold",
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
});
