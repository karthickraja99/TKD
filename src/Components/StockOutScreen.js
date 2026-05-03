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
import { SafeAreaView } from "react-native-safe-area-context";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Dropdown } from "react-native-element-dropdown";
import Icon from "react-native-vector-icons/MaterialIcons";
import Ionicons from "react-native-vector-icons/Ionicons";
import { fetchMaterialData, fetchGradeData, createStockOut, fetchQytData, fetchPlants, fetchSites } from "../Common/Networking";
import { ActivityIndicator } from 'react-native';
import CustomModal from "./CustomModal";

export default function StockOutScreen({ navigation }) {
  const { width } = useWindowDimensions();
  const isTablet = width > 768;
  const [date, setDate] = useState(new Date());
  const [showPicker, setShowPicker] = useState(false);
  const [dcNumber, setDcNumber] = useState("");
  const [receiptType, setReceiptType] = useState(""); // "DC Number" | "Invoice Number"
  const [loading, setLoading] = useState(false);
  const [alertConfig, setAlertConfig] = useState({ visible: false, type: '', message: '' });
  // Form States
  const [fromPlant, setFromPlant] = useState("");
  const [toSiteType, setToSiteType] = useState("");
  const [siteName, setSiteName] = useState(null);
  const [materialType, setMaterialType] = useState(null);
  const [grade, setGrade] = useState("");
  const [qty, setQty] = useState("");
  const [stockOutId, setStockOutId] = useState("")
  const [vehicleNo, setVehicleNo] = useState("");
  const [gst, setGst] = useState("");
  const [invoiceNumber, setInvoiceNumber] = useState("");
  const [vehicleType, setVehicleType] = useState("");
  const [totalAmt, setTotalAmt] = useState("");
  const [rate, setRate] = useState("");
  const [advance, setAdvance] = useState("");
  // const [materialList, setMaterialList] = useState([]);
  const [selectedSite, setSelectedSite] = useState("");
  const [gradeList, setGradeList] = useState([]);
  const [quantityList, setQuantityList] = useState([]);
  const [balanceamt, setBalanceAmt] = useState("");
  const [pickerMode, setPickerMode] = useState("date");
  const [transporter, setTransporter] = useState("")
  const [grossWeight, setGrossWeight] = useState("");
  const [tareWeight, setTareWeight] = useState("");
  const [netWeight, setNetWeight] = useState("");
  const [plantList, setPlantList] = useState([]);
  const [siteList, setSiteList] = useState([]);
  const [errors, setErrors] = useState({
    fromPlant: "",
    toSiteType: "",
    materialType: "",
    grade: "",
    qty: "",
    // supervisor: "",
    // vendor: "",
    totalAmt: "",
    balanceamt: "",
    // deliveryChallan:"",
    advance: "",
    gross: "",
    stockOutId: "",
    vehicleNo: "",
    vehicleType: "",
    materialList: "",
    selectedSite: "",
    gradeList: "",
    pickerMode: "",
    transporter: "",
    receiptType: "",
    dcNumber: "",
    netWght: "",
    tarWght: "",
    gst: "",
    invoiceNumber: "",

  });
  const materialList = [
    { label: "RMC", value: "RMC" },
    { label: "BT", value: "BT" },
  ];
  const rmcGrades = [
    { label: "M20", value: "M20" },
    { label: "M25", value: "M25" },
    { label: "M30", value: "M30" },
    { label: "M35", value: "M35" },
    { label: "M40", value: "M40" },
  ];

  const otherGrades = [
    { label: "BC", value: "BC" },
    { label: "BM", value: "BM" },
  ];



  const vehicleTypeList = [
    { label: "TDK", value: "TDK" },
    { label: "Rent", value: "Rent" },
  ];

  const receiptTypeList = [
    { label: "DC Number", value: "DC Number" },
    { label: "Invoice Number", value: "Invoice Number" },
  ];


  // useEffect(() => {
  //   const loadMaterials = async () => {
  //     const data = await fetchMaterialData();

  //     if (data && Array.isArray(data)) {
  //       const formatted = data.map(item => ({
  //         label: item.grade,     // what user sees
  //         value: item.grade,   // internal value
  //       }));
  //       console.log("formatted", formatted)
  //       setMaterialList(formatted);
  //     }

  //   };

  //   loadMaterials();
  // }, []);

  // useEffect(() => {
  //   console.log("materialType", materialType)
  //   if (!materialType) {
  //     console.log("materialType1111", materialType)
  //     setGradeList([]);
  //     setGrade("");
  //     setQuantityList([])
  //     return;
  //   }

  useEffect(() => {
    const loadDropdowns = async () => {
      try {
        const [plantData, siteData] = await Promise.all([
          fetchPlants(),
          fetchSites(),
        ]);
        if (plantData && Array.isArray(plantData)) {
          setPlantList(plantData.map((item) => ({ label: item.value, value: item.value })));
        }
        if (siteData && Array.isArray(siteData)) {
          setSiteList(siteData.map((item) => ({ label: item.value, value: item.value })));
        }
      } catch (err) {
        console.error("Failed to load dropdown data", err);
      }
    };
    loadDropdowns();
  }, []);

  useEffect(() => {
    if (!materialType) {
      setGradeList([]);
      setQuantityList([]);
      setGrade("");
      setQty("");
      return;
    }

    if (materialType === "RMC") {
      setGradeList(rmcGrades);
    } else {
      setGradeList(otherGrades);
    }

    setGrade("");
    setQty("");
  }, [materialType]);


  const submitForm = async () => {
    console.log("materialType", materialType)
    const currentPayload = {
      stockOut: "",
      date: new Date(date).toLocaleDateString('en-CA'),
      dcNumber: dcNumber,
      materialType: materialType,
      grade: grade,
      gross: Number(grossWeight || 0),
      netWeight: Number(netWeight || 0),
      vehicleNumber: vehicleNo,
      vehicleType: vehicleType,
      transporter: transporter,
      fromPlants: fromPlant.toLowerCase(),
      toSites: toSiteType,
      advanceToDriver: Number(advance || 0),
      balanceAmount: 0,
      tarWeight: String(tareWeight || "0"),
      quanity: String(qty || "0"),
      gstNumber: "",
      invoiceNumber: invoiceNumber,
      gstPercentage: gst || "",
      type: "stockOutPlant"
    };
    console.log("currentPayload", currentPayload)

    if (
      !receiptType ||
      (receiptType === "DC Number" && !dcNumber) ||
      (receiptType === "Invoice Number" && !invoiceNumber) ||
      !materialType ||
      (materialType != "LDO Oil" && !grade) ||
      (materialType == "BT" && !grossWeight) ||
      (materialType == "BT" && !tareWeight) ||
      // !vehicleType ||
      !fromPlant ||
      !toSiteType ||
      !transporter ||
      !vehicleNo
    ) {

      setErrors({
        receiptType: !receiptType ? "*Required Field" : "",
        dcNumber: (receiptType === "DC Number" && !dcNumber) ? "*Required Field" : "",
        invoiceNumber: (receiptType === "Invoice Number" && !invoiceNumber) ? "*Required Field" : "",
        materialType: !materialType ? "*Required Field" : "",
        grade: (materialType != "LDO Oil" && !grade) ? "*Required Field" : "",
        // qty: !qty ? "*Required Field" : "",
        gross: materialType == "BT" && !grossWeight ? "*Required Field" : "",
        // totalAmt: totalAmt === "" ? "*Required Field" : "",
        // advance: !advance ? "*Required Field" : "",
        // balanceamt: !balanceamt ? "*Required Field" : "",
        // stockOutId: !stockOutId ? "*Required Field" : "",
        vehicleNo: !vehicleNo ? "*Required Field" : "",
        vehicleType: "",
        transporter: !transporter ? "*Required Field" : "",
        fromPlant: !fromPlant ? "*Required Field" : "",
        toSiteType: !toSiteType ? "*Required Field" : "",
        // selectedSite: !selectedSite ? "*Required Field" : "",
        // netWght: !netWeight ? "*Required field" : "",
        tarWght: materialType == "BT" && !tareWeight ? "*Required field" : "",
        // gst: !gst ? "*Required Field" : "",
        // invoiceNumber: !invoiceNumber ? "*Required Field" : "",
      });

      return;
    }

    try {
      setLoading(true)
      const res = await createStockOut(currentPayload);

      setAlertConfig({ visible: true, type: 'success', message: res.message || "Stock Out Successful" });

      // ✅ RESET FORM PROPERLY
      setSelectedSite("");
      setQty("");
      setNetWeight("")
      setTareWeight("")
      setMaterialType("");
      setGrade("");
      setVehicleNo("");
      setVehicleType("");
      setFromPlant("Plant 1");
      setToSiteType("");
      setAdvance("");
      setBalanceAmt("");
      setGrossWeight("");
      setTotalAmt("");
      setRate("");
      setStockOutId("");
      setReceiptType("");
      setDcNumber("");
      setTransporter("");
      setSiteName("");
      setGst("");
      setInvoiceNumber("");

      setDate(new Date()); // ✅ Correct reset
      setLoading(false)

      setErrors({
        receiptType: "",
        dcNumber: "",
        materialType: "",
        grade: "",
        qty: "",
        gross: "",
        totalAmt: "",
        // advance: "",
        balanceamt: "",
        stockOutId: "",
        vehicleNo: "",
        vehicleType: "",
        transporter: "",
        fromPlant: "",
        toSiteType: "",
        selectedSite: "",
        netWght: "",
        tarWght: "",
        gst: "",
        invoiceNumber: "",
      });

    } catch (error) {
      setLoading(false)
      setAlertConfig({ visible: true, type: 'error', message: error.message || "Something went wrong" });
    }
  };



  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }}>

      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={26} color="#fff" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Stock Out</Text>

        <View style={styles.headerIcons}>
        </View>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
        style={{ flex: 1 }}
      >
        <ScrollView
          style={[isTablet && { backgroundColor: "#f5f5f5" }]}
          contentContainerStyle={[styles.container, isTablet && { paddingVertical: 20, backgroundColor: "#f5f5f5" }]}
          keyboardShouldPersistTaps="handled"
        >
          <View style={isTablet ? styles.tabletCard : { flex: 1 }}>

            {/* DATE ROW */}
            <TouchableOpacity
              style={styles.dateRow}
              onPress={() => {
                if (!loading) {
                  setShowPicker(true);
                }
              }}
              disabled={loading}
            >
              <Icon name="calendar-month" size={20} style={{ color: "#000" }} />
              <Text style={[styles.dateText, { marginLeft: 10, flex: 1 }]} numberOfLines={1} ellipsizeMode="tail">
                {date.toDateString()}
              </Text>

              {/* <Text style={[styles.dateText, { marginLeft: 15 }]}>
            {date.toLocaleTimeString()}
          </Text> */}
            </TouchableOpacity>
            {/* {showPicker && (
  <DateTimePicker
    value={date}
    mode="date"
    display="default"
    onChange={(event, selectedDate) => {
      if (event?.type === "dismissed") {
        setShowPicker(false);
        return;
      }

      if (selectedDate) {
        if (pickerMode === "date") {
          // Set selected date, then open time picker
          const newDate = new Date(date);
          newDate.setFullYear(
            selectedDate.getFullYear(),
            selectedDate.getMonth(),
            selectedDate.getDate()
          );

          setDate(newDate);
          setPickerMode("time"); // ✅ important
        } else {
          // Set selected time and close picker
          const newDate = new Date(date);
          newDate.setHours(
            selectedDate.getHours(),
            selectedDate.getMinutes()
          );

          setDate(newDate);
          setShowPicker(false); // ✅ close picker
        }
      }
    }}
  />
)} */}

            {showPicker && (
              <DateTimePicker
                value={date}
                mode="date"          // ✅ only date
                display="default"
                maximumDate={new Date()}
                onChange={(event, selectedDate) => {
                  setShowPicker(false); // ✅ close picker always

                  if (event?.type === "dismissed") {
                    return;
                  }

                  if (selectedDate) {
                    setDate(selectedDate); // ✅ set only date
                  }
                }}
              />
            )}


            <View style={styles.row}>
              <View style={styles.col}>
                {/* MATERIAL TYPE */}
                <Text style={styles.label}>Material Type <Text style={{ color: "red" }}>*</Text></Text>
                <Dropdown
                  style={styles.dropdown}
                  data={materialList}
                  labelField="label"
                  valueField="value"
                  value={materialType}
                  placeholder="Select"
                  placeholderStyle={styles.placeholderStyle}
                  selectedTextStyle={styles.dropdownText}
                  itemTextStyle={styles.dropdownItemText}
                  disable={loading}
                  onChange={(item) => {
                    setMaterialType(item.value);
                    setGrade("");
                    setErrors((prev) => ({ ...prev, materialType: "" }));
                  }}
                />
                {!!errors.materialType && <Text style={styles.err}>{errors.materialType}</Text>}
              </View>

              <View style={styles.col}>
                <Text style={styles.label}>GST(%)</Text>
                <TextInput
                  placeholderTextColor="#a7a7a7ff"
                  style={styles.input}
                  value={gst}
                  editable={!loading}
                  placeholder="GST(%)"
                  keyboardType="numeric"
                  onChangeText={(text) => {
                    const sanitized = text.replace(/[^0-9.]/g, '');
                    const parts = sanitized.split('.');
                    const finalValue = parts.length > 2 ? `${parts[0]}.${parts.slice(1).join('')}` : sanitized;
                    setGst(finalValue);
                    if (finalValue) setErrors((prev) => ({ ...prev, gst: "" }));
                  }}
                  disableFullscreenUI={true}
                  cursorColor="rgb(0, 150, 136)"
                />
              </View>
            </View>
            {/* GRADE & QTY */}
            <View style={styles.row}>
              {/* <View style={{ flex: 1, marginRight: 10 }}>
            <Text style={styles.label}>Grade</Text>
            <Dropdown
              style={styles.dropdown}
              data={gradeList}
              labelField="label"
              valueField="value"
              placeholder="Select Grade"
              value={grade}
              placeholderStyle={styles.dropdownText}
            selectedTextStyle={styles.dropdownText}
            itemTextStyle={styles.dropdownItemText}
              onChange={(item) => setGrade(item.value)}
            />
            {errors.grade ? <Text style={styles.err}>{errors.grade}</Text>:<View style={{ marginBottom: 10 }} />}
          </View> */}
              <View style={styles.col}>
                <Text style={styles.label}>Grade <Text style={{ color: "red" }}>*</Text></Text>
                <Dropdown
                  style={styles.dropdown}
                  data={gradeList}
                  labelField="label"
                  valueField="value"
                  placeholder="Select"
                  value={grade}
                  disable={loading}
                  onChange={(item) => {
                    setGrade(item.value);
                    if (item.value) setErrors((prev) => ({ ...prev, grade: "" }));
                  }}
                  placeholderStyle={styles.placeholderStyle}
                  selectedTextStyle={styles.dropdownText}
                  itemTextStyle={styles.dropdownItemText}
                  disableFullscreenUI={true}
                  cursorColor="rgb(0, 150, 136)"
                />
                {!!errors.grade && <Text style={styles.err}>{errors.grade}</Text>}

              </View>

              {materialType == "RMC" ?
                <View style={styles.col}>
                  {/* <Text style={styles.label}>QTY</Text>
            <TextInput
              style={styles.input}
              keyboardType="numeric"
              value={qty}
              placeholder="Quantity"
              onChangeText={setQty}
            />
            {errors.qty && <Text style={styles.err}>{errors.qty}</Text>} */}

                  <View style={styles.col}>
                    <Text style={styles.label}>{"QTY (M3cube)"}</Text>
                    <TextInput placeholderTextColor="#a7a7a7ff"
                      style={[styles.input, styles.dropdownText]}
                      placeholder="Enter Quantity"
                      keyboardType="numeric"
                      value={qty}
                      editable={!loading}
                      onChangeText={(text) => {
                        const sanitized = text.replace(/[^0-9.]/g, '');
                        const parts = sanitized.split('.');
                        const finalValue = parts.length > 2 ? `${parts[0]}.${parts.slice(1).join('')}` : sanitized;
                        setQty(finalValue);
                        if (finalValue) setErrors((prev) => ({ ...prev, qty: "" }));
                      }}
                      disableFullscreenUI={true}
                      cursorColor="rgb(0, 150, 136)"
                    />

                    {/* {!!errors.qty && <Text style={styles.err}>{errors.qty}</Text>} */}
                  </View>
                </View> : null}
            </View>
            {/* Extra weight fields only for BC / BT */}
            {(grade === "BC" || grade === "BM") && (
              <>
                {/* <Text style={styles.label}>Gross Weight</Text>
    <TextInput
      style={styles.input}
      keyboardType="numeric"
      placeholder="Enter Gross Weight"
      value={grossWeight}
      onChangeText={setGrossWeight}
    />

    <Text style={styles.label}>Tare Weight</Text>
    <TextInput
      style={styles.input}
      keyboardType="numeric"
      placeholder="Enter Tare Weight"
      value={tareWeight}
      onChangeText={setTareWeight}
    /> */}



                <View style={styles.row}>
                  <View style={styles.col}>
                    <Text style={styles.label}>Gross Wt. <Text style={{ color: "red" }}>*</Text></Text>
                    <TextInput placeholderTextColor="#a7a7a7ff"
                      style={[styles.input, styles.weightInput]}
                      keyboardType="numeric"
                      value={grossWeight}
                      editable={!loading}
                      placeholder="Gross Wt."
                      onChangeText={(text) => {
                        const sanitized = text.replace(/[^0-9.]/g, '');
                        const parts = sanitized.split('.');
                        const finalValue = parts.length > 2 ? `${parts[0]}.${parts.slice(1).join('')}` : sanitized;

                        setGrossWeight(finalValue);
                        const gross = Number(finalValue) || 0;
                        const tare = Number(tareWeight) || 0;
                        setNetWeight(gross - tare);
                        if (finalValue) setErrors((prev) => ({ ...prev, gross: "" }));
                      }}
                      disableFullscreenUI={true}
                      cursorColor="rgb(0, 150, 136)"
                    />
                    {!!errors.gross && <Text style={styles.err}>{errors.gross}</Text>}
                  </View>
                  <View style={styles.col}>
                    <Text style={styles.label}>Tare Wt. <Text style={{ color: "red" }}>*</Text></Text>
                    <TextInput placeholderTextColor="#a7a7a7ff"
                      style={[styles.input, styles.weightInput]}
                      keyboardType="numeric"
                      placeholder="Tare Wt."
                      value={tareWeight}
                      editable={!loading}
                      onChangeText={(text) => {
                        const sanitized = text.replace(/[^0-9.]/g, '');
                        const parts = sanitized.split('.');
                        const finalValue = parts.length > 2 ? `${parts[0]}.${parts.slice(1).join('')}` : sanitized;

                        setTareWeight(finalValue);
                        const tare = Number(finalValue) || 0;
                        const gross = Number(grossWeight) || 0;
                        setNetWeight(gross - tare);
                        if (finalValue) setErrors((prev) => ({ ...prev, tarWght: "" }));
                      }}
                      disableFullscreenUI={true}
                      cursorColor="rgb(0, 150, 136)"
                    />
                    {errors.tarWght && <Text style={styles.err}>{errors.tarWght}</Text>}
                  </View>

                  <View style={styles.col}>
                    <Text style={styles.label}>Net Wt.</Text>
                    <TextInput placeholderTextColor="#a7a7a7ff"
                      style={[styles.input, styles.weightInput]}
                      value={String(netWeight)}
                      editable={false}
                      placeholder="Net Wt."
                      disableFullscreenUI={true}
                      cursorColor="rgb(0, 150, 136)"
                    />
                    {errors.netWght && <Text style={styles.err}>{errors.netWght}</Text>}
                  </View>
                </View>







              </>
            )}
            {/* <Text style={styles.label}>Stock Out ID</Text>
        <TextInput
          style={styles.input}
          value={stockOutId}
          placeholder="Enter Stock Out ID"
          onChangeText={setStockOutId}
        />
        {errors.stockOutId ? <Text style={styles.err}>{errors.stockOutId}</Text>:<View style={{ marginBottom: 10 }} />} */}

            {/* ROW 1 - FROM / TO */}


            {/* SITE NAME */}
            {/* <Text style={styles.label}>Site</Text>
        <TextInput
          style={styles.input}
          value={selectedSite}
          placeholder="Enter Site"
          onChangeText={setSelectedSite}
        />
        {errors.selectedSite ? <Text style={styles.err}>{errors.selectedSite}</Text>:<View style={{ marginBottom: 10 }} />} */}
            <View style={styles.row}>
              <View style={styles.col}>
                <Text style={styles.label}>From Plant <Text style={{ color: "red" }}>*</Text></Text>
                <Dropdown
                  style={styles.dropdown}
                  data={plantList}
                  labelField="label"
                  valueField="value"
                  placeholder="Select"
                  value={fromPlant}
                  disable={loading}
                  onChange={(item) => {
                    setFromPlant(item.value);
                    if (item.value) setErrors((prev) => ({ ...prev, fromPlant: "" }));
                  }}
                  placeholderStyle={styles.placeholderStyle}
                  selectedTextStyle={styles.dropdownText}
                  itemTextStyle={styles.dropdownItemText}
                  disableFullscreenUI={true}
                  cursorColor="rgb(0, 150, 136)"
                />
                {!!errors.fromPlant && <Text style={styles.err}>{errors.fromPlant}</Text>}
              </View>

              <View style={styles.col}>
                {/* <Text style={styles.label}>To (Site Type)</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter Site"
              value={toSiteType}
              onChangeText={setToSiteType}
            />
            {errors.toSiteType ? <Text style={styles.err}>{errors.toSiteType}</Text>:<View style={{ marginBottom: 10 }} />} */}
                <Text style={styles.label}>Site Code <Text style={{ color: "red" }}>*</Text></Text>
                <Dropdown
                  style={styles.dropdown}
                  data={siteList}
                  labelField="label"
                  valueField="value"
                  placeholder="Select"
                  value={toSiteType}
                  disable={loading}
                  onChange={(item) => {
                    setToSiteType(item.value);
                    if (item.value) setErrors((prev) => ({ ...prev, toSiteType: "" }));
                  }}
                  placeholderStyle={styles.placeholderStyle}
                  selectedTextStyle={styles.dropdownText}
                  itemTextStyle={styles.dropdownItemText}
                  disableFullscreenUI={true}
                  cursorColor="rgb(0, 150, 136)"
                />
                {!!errors.toSiteType && <Text style={styles.err}>{errors.toSiteType}</Text>}


              </View>
            </View>














            {/* TRANSPORTER & VEHICLE # */}
            <View style={styles.row}>
              {/* <View style={styles.col}>
              <Text style={styles.label}>Transporter Name <Text style={{ color: "red" }}>*</Text></Text>
              <TextInput
                placeholderTextColor="#a7a7a7ff"
                style={styles.input}
                value={transporter}
                editable={!loading}
                placeholder="Transporter Name"
                onChangeText={(text) => {
                  setTransporter(text);
                  if (text) setErrors((prev) => ({ ...prev, transporter: "" }));
                }}
                disableFullscreenUI={true}
                cursorColor="rgb(0, 150, 136)"
              />
              {!!errors.transporter && <Text style={styles.err}>{errors.transporter}</Text>}
            </View> */}

              <View style={styles.col}>
                <Text style={styles.label}>Vehicle Type</Text>
                <Dropdown
                  style={styles.dropdown}
                  data={vehicleTypeList}
                  labelField="label"
                  valueField="value"
                  placeholder="Select"
                  value={vehicleType}
                  disable={loading}
                  onChange={(item) => {
                    setVehicleType(item.value);
                    if (item.value === "TDK") {
                      setTransporter("TDK");
                      setErrors((prev) => ({ ...prev, vehicleType: "", transporter: "" }));
                    } else {
                      setTransporter("");
                      if (item.value) setErrors((prev) => ({ ...prev, vehicleType: "" }));
                    }
                  }}
                  placeholderStyle={styles.placeholderStyle}
                  selectedTextStyle={styles.dropdownText}
                  itemTextStyle={styles.dropdownItemText}
                  disableFullscreenUI={true}
                  cursorColor="rgb(0, 150, 136)"
                />
              </View>

              <View style={styles.col}>
                <Text style={styles.label}>Vehicle Number <Text style={{ color: "red" }}>*</Text></Text>
                <TextInput placeholderTextColor="#a7a7a7ff"
                  style={styles.input}
                  placeholder="Vehicle Number"
                  value={vehicleNo}
                  editable={!loading}
                  onChangeText={(text) => {
                    setVehicleNo(text);
                    if (text) setErrors((prev) => ({ ...prev, vehicleNo: "" }));
                  }}
                  disableFullscreenUI={true}
                  cursorColor="rgb(0, 150, 136)"
                />
                {!!errors.vehicleNo && <Text style={styles.err}>{errors.vehicleNo}</Text>}
              </View>
            </View>

            {/* VEHICLE TYPE & ADVANCE TO DRIVER */}
            <View style={styles.row}>
              {/* <View style={styles.col}>
              <Text style={styles.label}>Vehicle Type</Text>
              <Dropdown
                style={styles.dropdown}
                data={vehicleTypeList}
                labelField="label"
                valueField="value"
                placeholder="Select"
                value={vehicleType}
                disable={loading}
                onChange={(item) => {
                  setVehicleType(item.value);
                  if (item.value) setErrors((prev) => ({ ...prev, vehicleType: "" }));
                }}
                placeholderStyle={styles.placeholderStyle}
                selectedTextStyle={styles.dropdownText}
                itemTextStyle={styles.dropdownItemText}
                disableFullscreenUI={true}
                cursorColor="rgb(0, 150, 136)"
              />
            </View> */}
              <View style={styles.col}>
                <Text style={styles.label}>Transporter Name <Text style={{ color: "red" }}>*</Text></Text>
                <TextInput
                  placeholderTextColor="#a7a7a7ff"
                  value={transporter}
                  editable={!loading && vehicleType !== "TDK"}
                  placeholder="Transporter Name"
                  style={[styles.input]}
                  onChangeText={(text) => {
                    setTransporter(text);
                    if (text) setErrors((prev) => ({ ...prev, transporter: "" }));
                  }}
                  disableFullscreenUI={true}
                  cursorColor="rgb(0, 150, 136)"
                />
                {!!errors.transporter && <Text style={styles.err}>{errors.transporter}</Text>}
              </View>

              <View style={styles.col}>
                <Text style={styles.label}>Advance to Driver</Text>
                <TextInput
                  placeholderTextColor="#a7a7a7ff"
                  style={styles.input}
                  value={advance}
                  editable={!loading}
                  placeholder="Advance to Driver"
                  keyboardType="numeric"
                  onChangeText={(text) => {
                    const sanitized = text.replace(/[^0-9.]/g, '');
                    const parts = sanitized.split('.');
                    const finalValue = parts.length > 2 ? `${parts[0]}.${parts.slice(1).join('')}` : sanitized;
                    setAdvance(finalValue);
                  }}
                  disableFullscreenUI={true}
                  cursorColor="rgb(0, 150, 136)"
                />
              </View>
            </View>


            <View style={styles.row}>
              <View style={styles.col}>
                <Text style={styles.label}>Receipt <Text style={{ color: "red" }}>*</Text></Text>
                <Dropdown
                  style={styles.dropdown}
                  data={receiptTypeList}
                  labelField="label"
                  valueField="value"
                  placeholder="Select"
                  value={receiptType}
                  disable={loading}
                  placeholderStyle={styles.placeholderStyle}
                  selectedTextStyle={styles.dropdownText}
                  itemTextStyle={styles.dropdownItemText}
                  onChange={(item) => {
                    setReceiptType(item.value);
                    setDcNumber("");
                    setInvoiceNumber("");
                    setErrors((prev) => ({ ...prev, dcNumber: "", invoiceNumber: "", receiptType: "" }));
                  }}
                  disableFullscreenUI={true}
                  cursorColor="rgb(0, 150, 136)"
                />
                {!!errors.receiptType && <Text style={styles.err}>{errors.receiptType}</Text>}
              </View>


              <View style={styles.col}>
                {receiptType === "DC Number" && (
                  <>
                    <Text style={styles.label}>DC Number <Text style={{ color: "red" }}>*</Text></Text>
                    <TextInput
                      placeholderTextColor="#a7a7a7ff"
                      style={styles.input}
                      value={dcNumber}
                      editable={!loading}
                      placeholder="Enter DC Number"
                      onChangeText={(text) => {
                        setDcNumber(text);
                        if (text) setErrors((prev) => ({ ...prev, dcNumber: "" }));
                      }}
                      disableFullscreenUI={true}
                      cursorColor="rgb(0, 150, 136)"
                    />
                    {!!errors.dcNumber && <Text style={styles.err}>{errors.dcNumber}</Text>}
                  </>
                )}
                {receiptType === "Invoice Number" && (
                  <>
                    <Text style={styles.label}>Invoice Number <Text style={{ color: "red" }}>*</Text></Text>
                    <TextInput
                      placeholderTextColor="#a7a7a7ff"
                      style={styles.input}
                      value={invoiceNumber}
                      editable={!loading}
                      placeholder="Enter Invoice Number"
                      keyboardType="numeric"
                      onChangeText={(text) => {
                        const sanitized = text.replace(/[^0-9.]/g, '');
                        const parts = sanitized.split('.');
                        const finalValue = parts.length > 2 ? `${parts[0]}.${parts.slice(1).join('')}` : sanitized;
                        setInvoiceNumber(finalValue);
                        if (finalValue) setErrors((prev) => ({ ...prev, invoiceNumber: "" }));
                      }}
                      disableFullscreenUI={true}
                      cursorColor="rgb(0, 150, 136)"
                    />
                    {!!errors.invoiceNumber && <Text style={styles.err}>{errors.invoiceNumber}</Text>}
                  </>
                )}
              </View>
            </View>

            {/* SUBMIT */}
            <TouchableOpacity style={styles.submitBtn} onPress={submitForm}>
              {loading ? <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "center" }}><Text style={styles.submitText}>Submit</Text><ActivityIndicator style={styles.Loader} size="small" color="#fff" /></View> : <Text style={styles.submitText}>Submit</Text>}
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

// ============================
// STYLES
// ============================
const styles = StyleSheet.create({
  // header: {
  //   height: 60,
  //   backgroundColor: "rgb(0, 150, 136)",
  //   flexDirection: "row",
  //   alignItems: "center",
  //   paddingHorizontal: 15,
  //   justifyContent: "space-between",
  // },
  dropdownText: {
    fontFamily: "Poppins-Light",
    fontSize: 14,
    color: "#000",
  },

  dropdownItemText: {
    fontFamily: "Poppins-Light",
    fontSize: 14,
    color: "#000",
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
  headerTitle: {
    fontSize: 20,
    color: "#fff",
    // fontWeight: "600",
    fontFamily: "Poppins-Bold",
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
    marginBottom: 5,
    marginLeft: 5,
    fontFamily: "Poppins-Light",
  },
  Loader: {
    // marginTop: 20,
    marginLeft: 10,
    marginBottom: 5,
  },

  dateText: {
    // marginLeft: 10,
    fontSize: 16,
    // fontWeight: "500",
    fontFamily: "Poppins-Medium",
    color: "#000",
  },

  label: {
    marginBottom: 0,
    fontSize: 14,
    // fontWeight: "500",
    fontFamily: "Poppins-Medium",
    color: "#000",
  },

  input: {
    height: 40,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    paddingHorizontal: 10,
    backgroundColor: "#fff",
    fontFamily: "Poppins-Regular",
    includeFontPadding: false,
    marginBottom: 12,
    color: "#000"
  },
  weightInput: {
    paddingHorizontal: 5,
    fontSize: 13,
    includeFontPadding: false,
  },

  dropdown: {
    height: 40,
    borderWidth: 1,
    borderRadius: 8,
    borderColor: "#ccc",
    paddingHorizontal: 10,
    marginBottom: 12,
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
    paddingVertical: 10,
    borderRadius: 8,
    marginTop: 15,
    // marginBottom: 40,
  },

  submitText: {
    color: "#fff",
    fontSize: 18,
    textAlign: "center",
    // fontWeight: "600",
    fontFamily: "Poppins-Bold",
  },
  dropdownText: {
    fontFamily: "Poppins-Light",
    fontSize: 14,
    color: "#333",
  },
  placeholderStyle: {
    fontFamily: "Poppins-Regular",
    fontSize: 14,
    color: "#a7a7a7ff",
  },

  dropdownItemText: {
    fontFamily: "Poppins-Light",
    fontSize: 14,
    color: "#000",
    paddingVertical: 0,
    marginVertical: 0,
    lineHeight: 15,
  },
});
