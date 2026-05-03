import React, { useState, useEffect } from "react";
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
import { SafeAreaView } from "react-native-safe-area-context";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Dropdown } from "react-native-element-dropdown";
import Icon from "react-native-vector-icons/Feather";
import { fetchMaterialData, fetchGradeData, fetchQytData, createStockInPlant, createStockInSite, fetchVendors, fetchPlants, fetchSites } from "../Common/Networking";

import { ActivityIndicator } from 'react-native';
import { useContextValue } from "../Common/Context";
import CustomModal from "./CustomModal";

export default function StockInScreen({ navigation }) {
  const { width } = useWindowDimensions();
  const isTablet = width > 768;
  const { getUsername } = useContextValue()
  const [date, setDate] = useState(new Date());
  const [showPicker, setShowPicker] = useState(false);
  const [alertConfig, setAlertConfig] = useState({ visible: false, type: '', message: '' });
  const [loading, setLoading] = useState(false)
  const [type, setType] = useState("Plant");
  const [selectedSite, setSelectedSite] = useState("");
  const [chalon, setChalon] = useState("")
  const [selectedPlant, setSelectedPlant] = useState("");
  const [materialType, setMaterialType] = useState("");
  const [weightType, setWeightType] = useState("");
  const [grossWeight, setGrossWeight] = useState("");
  const [tareWeight, setTareWeight] = useState("");
  const [netWeight, setNetWeight] = useState("");
  const [sqmm, setSqmm] = useState("")
  const [unitType, setUnitType] = useState("")
  const [gst, setGst] = useState("");
  const [invoiceNumber, setInvoiceNumber] = useState("");

  const [grade, setGrade] = useState("");
  const [qty, setQty] = useState("");
  const [supervisor, setSupervisor] = useState(getUsername);
  const [vendor, setVendor] = useState("");
  const [totalAmount, setTotalAmount] = useState("");
  const [advance, setAdvance] = useState("");
  const [balanceamt, setBalanceAmt] = useState("");
  const [dcNumber, setDcNumber] = useState("")
  const [receiptType, setReceiptType] = useState("") // "DC Number" | "Invoice Number"
  // const [materialList, setMaterialList] = useState([]);
  const [gradeList, setGradeList] = useState([]);
  const [quantityList, setQuantityList] = useState([]);
  const [pickerMode, setPickerMode] = useState("date");
  const [rate, setRate] = useState("")
  const [vendorList, setVendorList] = useState([]);
  const [plantList, setPlantList] = useState([]);
  const [siteList, setSiteList] = useState([]);
  const [errors, setErrors] = useState({
    plant: "",
    site: "",
    materialType: "",
    weightType: "",
    grade: "",
    qty: "",
    supervisor: "",
    vendor: "",
    totalAmount: "",
    balanceamt: "",
    deliveryChallan: "",
    advance: "",
    grossWeight: "",
    tareWeight: "",
    netWeight: "",
    rate: "",
    unitType: "",
    gst: "",
    invoiceNumber: "",

  });
  const weightTypeList = [
    { label: "Tonnage", value: "Tonnage" },
    { label: "CFT", value: "CFT" },
    { label: "Bag", value: "Bag" },
  ];

  const unitTypeList = [
    { label: "Length", value: "Length" },
    { label: "Coils", value: "Coils" },
    { label: "Meters", value: "Meters" },
  ];
  const receiptTypeList = [
    { label: "DC Number", value: "DC Number" },
    { label: "Invoice Number", value: "Invoice Number" },
  ];


  const plantMaterialConfig = {
    MSAND: {
      gradeType: "dropdown",
      grades: [
        { label: "Nice", value: "Nice" },
        { label: "Normal", value: "Normal" },
      ],
      qtyType: "input",
      qtyList: [],
    },

    Aggregate: {
      gradeType: "dropdown",
      grades: [
        { label: "Chips", value: "Chips" },
        { label: "6MM", value: "6MM" },
        { label: "12MM", value: "12MM" },
        { label: "20MM", value: "20MM" },
        { label: "GSB", value: "GSB" },
        { label: "WMM", value: "WMM" },
      ],
      qtyType: "dropdown",
      qtyList: [{ label: "Metric Tons", value: "Metric Tons" }],
    },

    Cement: {
      gradeType: "dropdown",
      grades: [
        { label: "OPC", value: "OPC" },
        { label: "PPC", value: "PPC" },
      ],
      qtyType: "dropdown",
      qtyList: [{ label: "Metric Tons", value: "Metric Tons" }],
    },

    Dust: {
      gradeType: "input",
      grades: [],
      qtyType: "dropdown",
      qtyList: [{ label: "Metric Tons", value: "Metric Tons" }],
    },

    "Bitumen Thar": {
      gradeType: "input",
      grades: [],
      qtyType: "dropdown",
      qtyList: [{ label: "Metric Tons", value: "Metric Tons" }],
    },

    "LDO Oil": {
      gradeType: "input",
      grades: [],
      qtyType: "input",
      qtyList: [],
    },

    Diesel: {
      gradeType: "input",
      grades: [],
      qtyType: "input",
      qtyList: [],
    },
    // "PVC Pipes": {
    //   gradeType: "input",
    //   grades: [],
    //   qtyType: "input",
    //   qtyList: [],
    // },
  };

  const siteMaterialConfig = {
    Steel: {
      gradeType: "dropdown",
      grades: [
        { label: "6MM", value: "6MM" },
        { label: "8", value: "8" },
        { label: "12", value: "12" },
        { label: "20", value: "20" },
        { label: "25", value: "25" },
        { label: "30", value: "30" },
        { label: "bindingwire", value: "Binding Wire" },
      ],
      qtyType: "input",
      qtyList: [],
    },

    Aggregate: {
      gradeType: "dropdown",
      grades: [
        { label: "Chips", value: "Chips" },
        { label: "6MM", value: "6MM" },
        { label: "12MM", value: "12MM" },
        { label: "20MM", value: "20MM" },
        { label: "GSP", value: "GSP" },
        { label: "Wetmix WMM", value: "Wetmix WMM" },
      ],
      qtyType: "input",
      qtyList: [],
    },
    Cement: {
      gradeType: "dropdown",
      grades: [
        { label: "OPC", value: "OPC" },
        { label: "PPC", value: "PPC" },
      ],
      qtyType: "dropdown",
      qtyList: [
        { label: "Metric Ton", value: "Metric Ton" },
        { label: "Kg", value: "Kg" },
        { label: "Bag", value: "Bag" },
        { label: "CFT", value: "CFT" },
        { label: "Ltr", value: "Ltr" },
      ],
    },
    "PVC Pipes": {
      gradeType: "input",
      grades: [],
      qtyType: "input",
      qtyList: [],
    },

    Wires: {
      gradeType: "dropdown",
      grades: [
        { label: "OPC", value: "OPC" },
        { label: "PPC", value: "PPC" },
      ],
      qtyType: "dropdown",
      qtyList: [{ label: "Coils / Meters", value: "Coils / Meters" }],
    },
    "FRP Manual Door": {
      gradeType: "dropdown",
      grades: [{ label: "600", value: "600" }, { label: "900", value: "900" }],
      qtyType: "dropdown",
      qtyList: [{ label: "MM", value: "MM" }],
    },
    "FRP Catchpit": {
      gradeType: "dropdown",
      grades: [{ label: "450*450", value: "450*450" }, { label: "600*600", value: "600*600" }],
      qtyType: "input",
      qtyList: [],
    },
    "CI Catchpit": {
      gradeType: "dropdown",
      grades: [{ label: "450*450", value: "450*450" }, { label: "600*600", value: "600*600" }],
      qtyType: "input",
      qtyList: [],
    },
    "FRP RWH": {
      gradeType: "dropdown",
      grades: [{ label: "600", value: "600" }, { label: "900", value: "900" }],
      qtyType: "input",
      qtyList: [],
    },
  };

  const plantMaterialList = Object.keys(plantMaterialConfig).map((key) => ({
    label: key,
    value: key,
  }));

  const siteMaterialList = Object.keys(siteMaterialConfig).map((key) => ({
    label: key,
    value: key,
  }));
  const materialList =
    type === "Plant" ? plantMaterialList : siteMaterialList;

  const currentConfig =
    type === "Plant"
      ? plantMaterialConfig[materialType]
      : siteMaterialConfig[materialType];

  const activeConfig =
    type === "Plant" ? plantMaterialConfig : siteMaterialConfig;


  const openDateTimePicker = () => {
    setPickerMode("date");
    setShowPicker(true);
  };

  useEffect(() => {
    const loadDropdowns = async () => {
      try {
        const [vendorData, plantData, siteData] = await Promise.all([
          fetchVendors(),
          fetchPlants(),
          fetchSites(),
        ]);
        if (vendorData && Array.isArray(vendorData)) {
          setVendorList(vendorData.map((item) => ({ label: item.value, value: item.value })));
        }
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
    // Auto-calculate for anything that is NOT Tonnage (e.g., CFT, Bag, LDO Oil, etc.)
    if (weightType !== "Tonnage") {
      const calculatedTotal = (Number(rate) || 0) * (Number(qty) || 0);
      setTotalAmount(String(calculatedTotal));

      const adv = Number(advance) || 0;
      setBalanceAmt(calculatedTotal - adv);
    }
  }, [rate, qty, weightType, advance]);
  const validate = () => {
    let newErrors = {};

    if (type === "Plant" && !selectedPlant) newErrors.plant = "*Required Field";
    if (type === "Site" && !selectedSite) newErrors.site = "*Required Field";
    if (!materialType) newErrors.materialType = "*Required Field";
    if (!vendor) newErrors.vendor = "*Required Field";
    if (!supervisor) newErrors.supervisor = "*Required Field";

    // Receipt validation — based on selected receipt type
    if (!receiptType) {
      newErrors.receiptType = "*Required Field";
    } else if (receiptType === "DC Number" && !chalon) {
      newErrors.deliveryChallan = "*Required Field";
    } else if (receiptType === "Invoice Number" && !invoiceNumber) {
      newErrors.invoiceNumber = "*Required Field";
    }

    const unitTypeMaterials = ["PVC Pipes", "Wires"];
    if (unitTypeMaterials.includes(materialType)) {
      if (!unitType) newErrors.unitType = "*Required Field";
    }



    if (weightType === "Tonnage" || grade === "BM") {
      if (!grossWeight) newErrors.grossWeight = "*Required Field";
      if (!tareWeight) newErrors.tareWeight = "*Required Field";
    }

    if (materialType === "LDO Oil" || materialType === "Diesel" || materialType === "PVC Pipes" || materialType === "Wires" || materialType === "FRP Manual Door" || materialType === "FRP Catchpit" || materialType === "CI Catchpit" || materialType === "FRP RWH" || weightType === "CFT" || weightType === "Bag") {
      if (!rate) newErrors.rate = "*Required Field";
      if (!qty) newErrors.qty = "*Required Field";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };



  const handleSubmit = async () => {
    if (!validate()) return;
    const payload = {
      stockInId: 0,
      plant: type === "Plant" ? selectedPlant : "",
      materialType: materialType || "",
      materialGrade: grade ? [grade] : [""],
      materialUnit: qty ? [qty] : [""],
      vendor: vendor || "",
      totalAmount: Number(totalAmount || 0),
      advance: Number(advance || 0),
      balance: Math.abs(Number(totalAmount) - Number(advance || 0)),
      supervisor: supervisor || "",
      date: new Date(date).toLocaleDateString('en-CA'),
      stockType: type.toLowerCase(),
      siteCode: type === "Site" ? selectedSite : "",
      deliveryChallan: chalon || "",
      grossWeight: Number(grossWeight || 0),
      tareWeight: Number(tareWeight || 0),
      netWeight: Number(netWeight || 0),
      quantity: Number(qty || 0),
      rate: Number(rate || 0),
      selectedWeight: weightType || "",
      selectUnitType: unitType || "",
      sqmm: Number(sqmm || 0),
      gstNumber: "",
      invoiceNumber: invoiceNumber || "",
      dcNumber: chalon || dcNumber || "",
      gstPercentage: gst || "",
      type: type === "Site" ? "stockInSite" : "stockInPlant"
    };

    try {
      setLoading(true)
      setErrors({});
      const res = type == "Plant" ? await createStockInPlant(payload) : await createStockInSite(payload)

      // setSelectedPlant("")
      setAlertConfig({ visible: true, type: 'success', message: res.message || "Stock In Successful" });

      setSelectedSite("")
      setChalon("")
      setMaterialType(null)
      setGrade("")
      setQty("")
      setSupervisor("")
      setVendor("")
      setTotalAmount("");
      setAdvance("");
      setBalanceAmt("");
      setSupervisor(getUsername);
      setDate(new Date());
      setLoading(false)
      setGrossWeight("")
      setTareWeight("")
      setNetWeight("")
      setWeightType("")
      setUnitType("")
      setSqmm("")
      setGst("")
      setInvoiceNumber("")

    } catch (error) {
      setLoading(false)
      setAlertConfig({ visible: true, type: 'error', message: error.message || "Something went wrong" });
    }
  };


  return (
    <SafeAreaView style={styles.container}>
      {/* Date & Time */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-left" size={22} color="#fff" />
        </TouchableOpacity>

        <Text style={styles.title}>Stock In</Text>

        <View style={styles.rightIcons}>
        </View>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
        style={{ flex: 1 }}
      >
        <ScrollView
          style={[styles.content, isTablet && { backgroundColor: "#f5f5f5", paddingHorizontal: 0 }]}
          contentContainerStyle={[{ flexGrow: 1 }, isTablet && { paddingVertical: 20 }]}
          keyboardShouldPersistTaps="handled"
        >
          <View style={isTablet ? styles.tabletCard : { flex: 1 }}>
            <TouchableOpacity
              style={styles.dateRow}
              onPress={() => {
                if (!loading) {
                  setShowPicker(true);
                  setPickerMode("date");
                }
              }}
              disabled={loading}
            >
              <Text style={styles.dateText} numberOfLines={1} ellipsizeMode="tail">
                <Icon name="calendar" size={20} /><View style={{ width: 10 }} />
                {date.toDateString()}
              </Text>
            </TouchableOpacity>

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




            {/* Radio Buttons */}
            <View style={styles.radioContainer}>
              <TouchableOpacity
                style={styles.radioItem}
                onPress={() => {
                  if (!loading) {
                    setType("Plant");
                    setSelectedPlant("");
                    setErrors({});
                    setWeightType("");
                    setGrade("");
                    setVendor("");
                    setTotalAmount("");
                    setAdvance("");
                    setChalon("");
                    setMaterialType("");
                    setGst("");
                    setInvoiceNumber("");
                  }
                }}
                disabled={loading}
              >
                <View style={styles.radioOuter}>
                  {type === "Plant" && <View style={styles.radioInner} />}
                </View>
                <Text style={styles.radioLabel}>Plant</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.radioItem}
                onPress={() => {
                  if (!loading) {
                    setType("Site")
                    setSelectedSite("");
                    setErrors({});
                    setWeightType("");
                    setGrade("");
                    setVendor("");
                    setTotalAmount("");
                    setAdvance("");
                    setChalon("");
                    setMaterialType("");
                    setGst("");
                    setInvoiceNumber("");
                  }
                }}
                disabled={loading}
              >
                <View style={styles.radioOuter}>
                  {type === "Site" && <View style={styles.radioInner} />}
                </View>
                <Text style={styles.radioLabel}>Site</Text>
              </TouchableOpacity>
            </View>

            {/* Select Site / Plant and GST */}
            <View style={styles.row}>
              <View style={styles.col}>
                {type === "Site" ? (
                  <>
                    <Text style={styles.label}>Site Code <Text style={{ color: "red" }}>*</Text></Text>
                    <Dropdown
                      style={styles.dropdown}
                      data={siteList}
                      labelField="label"
                      valueField="value"
                      placeholder="Select"
                      value={selectedSite}
                      disable={loading}
                      onChange={(item) => {
                        setSelectedSite(item.value);
                        if (item.value) setErrors((prev) => ({ ...prev, site: "" }));
                      }}
                      placeholderStyle={styles.placeholderStyle}
                      selectedTextStyle={styles.dropdownText}
                      itemTextStyle={styles.dropdownItemText}
                    />
                    {!!errors.site && <Text style={styles.err}>{errors.site}</Text>}
                  </>
                ) : (
                  <>
                    <Text style={styles.label}>Plant <Text style={{ color: "red" }}>*</Text></Text>
                    <Dropdown
                      style={styles.dropdown}
                      data={plantList}
                      labelField="label"
                      valueField="value"
                      placeholder="Select"
                      value={selectedPlant}
                      disable={loading}
                      onChange={(item) => {
                        setSelectedPlant(item.value);
                        if (item.value) setErrors((prev) => ({ ...prev, plant: "" }));
                      }}
                      placeholderStyle={styles.placeholderStyle}
                      selectedTextStyle={styles.dropdownText}
                      itemTextStyle={styles.dropdownItemText}
                    />
                    {!!errors.plant && <Text style={styles.err}>{errors.plant}</Text>}
                  </>
                )}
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



            <View style={(materialType === "Dust" || materialType === "Bitumen Thar" || materialType === "FRP Manual Door" || materialType === "FRP Manual door" || materialType === "FRP Catchpit" || materialType === "CI Catchpit" || materialType === "FRP RWH" || (type === "Site" && materialType === "Wires") || (type === "Site" && materialType === "PVC Pipes")) ? styles.row : {}}>
              <View style={(materialType === "Dust" || materialType === "Bitumen Thar" || materialType === "FRP Manual Door" || materialType === "FRP Manual door" || materialType === "FRP Catchpit" || materialType === "CI Catchpit" || materialType === "FRP RWH" || (type === "Site" && materialType === "Wires") || (type === "Site" && materialType === "PVC Pipes")) ? styles.col : {}}>
                <Text style={styles.label}>Material Type <Text style={{ color: "red" }}>*</Text></Text>

                <Dropdown
                  style={styles.dropdown}
                  data={materialList}
                  labelField="label"
                  valueField="value"
                  value={materialType}
                  placeholder={`Select`}
                  disable={!type || loading}
                  onChange={(item) => {
                    setMaterialType(item.value);
                    if (item.value) setErrors((prev) => ({ ...prev, materialType: "" }))
                    setGrade("");
                    setQty("");
                    setWeightType("");
                    setGrossWeight("");
                    setTareWeight("");
                    setNetWeight("");
                  }}
                  placeholderStyle={styles.placeholderStyle}
                  selectedTextStyle={styles.dropdownText}
                  itemTextStyle={styles.dropdownItemText}
                />

                {!errors.materialType == "" && (
                  <Text style={styles.err}>{errors.materialType}</Text>
                )}
              </View>

              {(materialType === "Dust" || materialType === "Bitumen Thar") && (
                <View style={styles.col}>
                  <Text style={styles.label}>Weight Type</Text>
                  <Dropdown
                    style={styles.dropdown}
                    data={weightTypeList.filter(i => {
                      if (materialType === "Steel") return i.value === "Tonnage";
                      return i.value !== "Bag" || materialType === "Cement";
                    })}
                    labelField="label"
                    valueField="value"
                    placeholder="Select"
                    value={weightType}
                    onChange={(item) => {
                      setWeightType(item.value);
                      setGrossWeight("");
                      setTareWeight("");
                      setNetWeight("");
                      setTotalAmount("");
                      if (item.value) setErrors((prev) => ({ ...prev, weightType: "" }));
                    }}
                    placeholderStyle={styles.placeholderStyle}
                    selectedTextStyle={styles.dropdownText}
                    itemTextStyle={styles.dropdownItemText}
                  />
                </View>
              )}

              {(type === "Site" && materialType === "PVC Pipes") && (
                <View style={styles.col}>
                  <Text style={styles.label}>Unit Type <Text style={{ color: "red" }}>*</Text></Text>
                  <Dropdown
                    style={styles.dropdown}
                    data={unitTypeList.filter(i => {
                      if (materialType === "Wires") return i.value === "Coils" || i.value === "Meters";
                      if (materialType === "PVC Pipes") return i.value === "Length" || i.value === "Meters";
                      return true;
                    })}
                    labelField="label"
                    valueField="value"
                    placeholder="Select"
                    value={unitType}
                    disable={loading}
                    onChange={(item) => {
                      setUnitType(item.value);
                      if (item.value) setErrors((prev) => ({ ...prev, unitType: "" }));
                    }}
                    placeholderStyle={styles.placeholderStyle}
                    selectedTextStyle={styles.dropdownText}
                    itemTextStyle={styles.dropdownItemText}
                  />
                  {!errors.unitType == "" && <Text style={styles.err}>{errors.unitType}</Text>}
                </View>
              )}

              {(materialType === "FRP Manual Door" || materialType === "FRP Manual door" || materialType === "FRP Catchpit" || materialType === "CI Catchpit" || materialType === "FRP RWH" || (type === "Site" && materialType === "Wires")) && (
                <View style={styles.col}>
                  <Text style={styles.label}>{materialType === "FRP Manual Door" || materialType === "FRP Manual door" || materialType === "FRP Catchpit" || materialType === "CI Catchpit" || materialType === "FRP RWH" || materialType === "Wires" ? "Grade (MM)" : "Grade (MM)"}</Text>

                  {currentConfig?.gradeType === "dropdown" ? (
                    <Dropdown
                      style={styles.dropdown}
                      data={currentConfig.grades}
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
                  ) : (
                    <TextInput placeholderTextColor="#a7a7a7ff"
                      style={styles.input}
                      placeholder="Enter Grade"
                      value={grade}
                      editable={!loading}
                      onChangeText={(text) => {
                        setGrade(text);
                        if (text) setErrors((prev) => ({ ...prev, grade: "" }));
                      }}
                      disableFullscreenUI={true}
                      cursorColor="rgb(0, 150, 136)"
                    />
                  )}
                  {!!errors.grade && <Text style={styles.err}>{errors.grade}</Text>}
                </View>
              )}
            </View>


            {(materialType !== "" && materialType != "LDO Oil") && (
              <View style={styles.row}>

                {/* ---------- GRADE ---------- */}
                {(materialType !== "Dust" && materialType !== "Bitumen Thar" && materialType !== "Diesel" && materialType !== "FRP Manual Door" && materialType !== "FRP Manual door" && materialType !== "FRP Catchpit" && materialType !== "CI Catchpit" && materialType !== "FRP RWH" && !(type === "Site" && materialType === "Wires") && !(type === "Site" && materialType === "PVC Pipes")) && (
                  <View style={styles.col}>
                    <Text style={styles.label}>{materialType === "PVC Pipes" || materialType === "Aggregate" || materialType === "Steel" || materialType === "FRP Manual door" || materialType === "FRP Catchpit" || materialType === "CI Catchpit" || materialType === "FRP RWH" || materialType === "Wires" ? "Grade (MM)" : "Grade (MM)"}</Text>

                    {currentConfig?.gradeType === "dropdown" ? (
                      <Dropdown
                        style={styles.dropdown}
                        data={currentConfig.grades}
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
                      />
                    ) : (
                      <TextInput placeholderTextColor="#a7a7a7ff"
                        style={styles.input}
                        placeholder="Enter Grade"
                        value={grade}
                        editable={!loading}
                        onChangeText={(text) => {
                          setGrade(text);
                          if (text) setErrors((prev) => ({ ...prev, grade: "" }));
                        }}
                        disableFullscreenUI={true}
                        cursorColor="rgb(0, 150, 136)"
                      />
                    )
                    }

                    {/* {!errors.grade == "" && <Text style={styles.err}>{errors.grade}</Text>} */}
                  </View>
                )}


                {/* ---------- QTY ---------- */}
                {/* <View style={{ flex: 1 }}>
      <Text style={styles.label}>QTY</Text>

      {currentConfig?.qtyType === "dropdown" ? (
        <Dropdown
          style={styles.dropdown}
          data={currentConfig.qtyList}
          labelField="label"
          valueField="value"
          placeholder="Select Qty"
          value={qty}
          onChange={(item) => setQty(item.value)}
          placeholderStyle={styles.dropdownText}
          selectedTextStyle={styles.dropdownText}
          itemTextStyle={styles.dropdownItemText}
        />
      ) : (
        <TextInput
          style={styles.input}
          placeholder="Enter Qty"
          keyboardType="numeric"
          value={qty}
          onChangeText={setQty}
        />
      )}

      {!errors.qty == "" && <Text style={styles.err}>{errors.qty}</Text>}
    </View> */}
                {(materialType === "MSAND" || materialType === "Steel" || materialType === "Aggregate" || materialType === "Cement") && (
                  <View style={styles.col}>
                    <Text style={styles.label}>Weight Type</Text>
                    <Dropdown
                      style={styles.dropdown}
                      data={weightTypeList.filter(i => {
                        if (materialType === "Steel") return i.value === "Tonnage";
                        return i.value !== "Bag" || materialType === "Cement";
                      })}
                      labelField="label"
                      valueField="value"
                      placeholder="Select"
                      value={weightType}
                      onChange={(item) => {
                        setWeightType(item.value);
                        setGrossWeight("");
                        setTareWeight("");
                        setNetWeight("");
                        setTotalAmount("");
                        if (item.value) setErrors((prev) => ({ ...prev, weightType: "" }));
                      }}
                      placeholderStyle={styles.placeholderStyle}
                      selectedTextStyle={styles.dropdownText}
                      itemTextStyle={styles.dropdownItemText}
                      disableFullscreenUI={true}
                      cursorColor="rgb(0, 150, 136)"
                    />
                    {/* {!errors.weightType == "" && <Text style={styles.err}>{errors.weightType}</Text>} */}
                  </View>
                )}

                {((materialType === "PVC Pipes" && type !== "Site") || materialType === "Wires") && (
                  <View style={styles.col}>
                    <Text style={styles.label}>Unit Type <Text style={{ color: "red" }}>*</Text></Text>
                    <Dropdown
                      style={styles.dropdown}
                      data={unitTypeList.filter(i => {
                        if (materialType === "Wires") return i.value === "Coils" || i.value === "Meters";
                        if (materialType === "PVC Pipes") return i.value === "Length" || i.value === "Meters";
                        return true;
                      })}
                      labelField="label"
                      valueField="value"
                      placeholder="Select"
                      value={unitType}
                      disable={loading}
                      onChange={(item) => {
                        setUnitType(item.value);
                        if (item.value) setErrors((prev) => ({ ...prev, unitType: "" }));
                      }}
                      placeholderStyle={styles.placeholderStyle}
                      selectedTextStyle={styles.dropdownText}
                      itemTextStyle={styles.dropdownItemText}
                      disableFullscreenUI={true}
                      cursorColor="rgb(0, 150, 136)"
                    />
                    {!errors.unitType == "" && <Text style={styles.err}>{errors.unitType}</Text>}
                  </View>
                )}

                {(type === "Site" && materialType === "Wires") && (
                  <View style={{ flex: 1 }}>
                    <Text style={styles.label}>sq.mm</Text>
                    <TextInput placeholderTextColor="#a7a7a7ff"
                      style={styles.input}
                      keyboardType="numeric"
                      value={sqmm}
                      editable={!loading}
                      placeholder="Enter Sq.mm"
                      onChangeText={(text) => {
                        setSqmm(text);
                        if (text) setErrors((prev) => ({ ...prev, sqmm: "" }));
                      }}
                      disableFullscreenUI={true}
                      cursorColor="rgb(0, 150, 136)"
                    />
                  </View>
                )}

              </View>
            )}

            {(materialType === "Wires" && type !== "Site") &&
              <>
                <Text style={styles.label}>sq.mm</Text>
                <TextInput placeholderTextColor="#a7a7a7ff"
                  style={styles.input}
                  keyboardType="numeric"
                  value={sqmm}
                  editable={!loading}
                  placeholder="Enter Sq.mm"
                  onChangeText={(text) => {
                    setSqmm(text);
                    if (text) setErrors((prev) => ({ ...prev, sqmm: "" }));
                  }}
                  disableFullscreenUI={true}
                  cursorColor="rgb(0, 150, 136)"
                />
              </>
            }

            {(weightType === "Tonnage" || grade === "BM") && (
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
                      if (finalValue) setErrors((prev) => ({ ...prev, grossWeight: "" }));
                    }}
                    disableFullscreenUI={true}
                    cursorColor="rgb(0, 150, 136)"
                  />
                  {!errors.grossWeight == "" && <Text style={styles.err}>{errors.grossWeight}</Text>}
                </View>


                <View style={styles.col}>
                  <Text style={styles.label}>Tare Wt. <Text style={{ color: "red" }}>*</Text></Text>
                  <TextInput placeholderTextColor="#a7a7a7ff"
                    style={[styles.input, styles.weightInput]}
                    keyboardType="numeric"
                    value={tareWeight}
                    editable={!loading}
                    placeholder="Tare Wt."
                    onChangeText={(text) => {
                      const sanitized = text.replace(/[^0-9.]/g, '');
                      const parts = sanitized.split('.');
                      const finalValue = parts.length > 2 ? `${parts[0]}.${parts.slice(1).join('')}` : sanitized;

                      setTareWeight(finalValue);
                      const tare = Number(finalValue) || 0;
                      const gross = Number(grossWeight) || 0;
                      setNetWeight(gross - tare);
                      if (finalValue) setErrors((prev) => ({ ...prev, tareWeight: "" }));
                    }}
                    disableFullscreenUI={true}
                    cursorColor="rgb(0, 150, 136)"
                  />
                  {!errors.tareWeight == "" && <Text style={styles.err}>{errors.tareWeight}</Text>}
                </View>


                <View style={styles.col}>
                  <Text style={styles.label}>Net Wt.</Text>
                  <TextInput placeholderTextColor="#a7a7a7ff"
                    style={styles.input}
                    value={String(netWeight)}
                    editable={false}
                    placeholder="Net Wt."
                    disableFullscreenUI={true}
                    cursorColor="rgb(0, 150, 136)"
                  />
                  {!errors.netWeight == "" && <Text style={styles.err}>{errors.netWeight}</Text>}
                </View>

              </View>
            )}



            {(materialType === "LDO Oil" || materialType === "Diesel" || materialType === "PVC Pipes" || materialType === "Wires" || materialType === "FRP Manual Door" || materialType === "FRP Catchpit" || materialType === "CI Catchpit" || materialType === "FRP RWH" || weightType === "CFT" || weightType === "Bag") && (
              <View style={styles.row}>
                <View style={styles.col}>
                  <Text style={styles.label}>Rate <Text style={{ color: "red" }}>*</Text></Text>
                  <TextInput placeholderTextColor="#a7a7a7ff"
                    style={styles.input}
                    placeholder="Enter Rate"
                    keyboardType="numeric"
                    value={rate}
                    editable={!loading}
                    onChangeText={(text) => {
                      const sanitized = text.replace(/[^0-9.]/g, '');
                      const parts = sanitized.split('.');
                      const finalValue = parts.length > 2 ? `${parts[0]}.${parts.slice(1).join('')}` : sanitized;
                      setRate(finalValue);
                      if (finalValue) setErrors((prev) => ({ ...prev, rate: "" }));
                    }}
                    disableFullscreenUI={true}
                    cursorColor="rgb(0, 150, 136)"
                  />
                  {!!errors.rate && <Text style={styles.err}>{errors.rate}</Text>}
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.label}>{materialType == "LDO Oil" || materialType == "Diesel" ? "QTY (ltrs)" : (materialType == "FRP Manual Door" || materialType == "FRP Manual door" || materialType === "FRP Catchpit" || materialType === "CI Catchpit" || materialType === "FRP RWH") ? (type === "Site" ? "QTY (unit)" : "QTY (mm)") : materialType === "PVC Pipes" ? "QTY (unit)" : unitType ? `QTY (${unitType})` : materialType === "Wires" ? "QTY (Coils/Meter)" : "QTY"} <Text style={{ color: "red" }}>*</Text></Text>

                  <TextInput placeholderTextColor="#a7a7a7ff"
                    style={styles.input}
                    placeholder="Enter Qty"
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

                  {!!errors.qty && <Text style={styles.err}>{errors.qty}</Text>}
                </View>
              </View>
            )}




            {/* Total Amount + Advance */}
            {/* Total Amount — shown when weight type is selected, or for liquid materials, or for Site+unit-type materials */}
            {(weightType !== "" || materialType === "LDO Oil" || materialType === "Diesel" ||
              (type === "Site" && ["PVC Pipes", "Wires"].includes(materialType) && unitType !== "") ||
              (type === "Site" && ["FRP Manual Door", "FRP Catchpit", "CI Catchpit", "FRP RWH"].includes(materialType))) && (
                <View style={{ width: "100%" }}>
                  <Text style={styles.label}>Total Amount</Text>
                  <TextInput
                    placeholderTextColor="#a7a7a7ff"
                    style={styles.input}
                    value={totalAmount}
                    editable={!loading && (weightType === "Tonnage" || (type === "Site" && (unitType !== "" || ["FRP Manual Door", "FRP Catchpit", "CI Catchpit", "FRP RWH"].includes(materialType))))}
                    // Tonnage → manual | CFT/Bag/liquid → auto | Site+unitType/FRP → manual
                    onChangeText={(text) => {
                      const sanitized = text.replace(/[^0-9.]/g, '');
                      const parts = sanitized.split('.');
                      const finalValue = parts.length > 2 ? `${parts[0]}.${parts.slice(1).join('')}` : sanitized;
                      setTotalAmount(finalValue);
                      const total = Number(finalValue) || 0;
                      const adv = Number(advance) || 0;
                      setBalanceAmt(total - adv);
                      if (finalValue) setErrors((prev) => ({ ...prev, totalAmount: "" }));
                    }}
                    keyboardType="numeric"
                    placeholder="Total Amount"
                    disableFullscreenUI={true}
                    cursorColor="rgb(0, 150, 136)"
                  />
                  {!!errors.totalAmount && <Text style={styles.err}>{errors.totalAmount}</Text>}
                </View>
              )}

            <View style={styles.row}>
              <View style={styles.col}>
                {/* Vendor */}
                <Text style={styles.label}>Vendor <Text style={{ color: "red" }}>*</Text></Text>
                <Dropdown
                  style={styles.dropdown}
                  data={vendorList}
                  labelField="label"
                  valueField="value"
                  placeholder="Select"
                  value={vendor}
                  disable={loading}
                  onChange={(item) => {
                    setVendor(item.value);
                    if (item.value) setErrors((prev) => ({ ...prev, vendor: "" }));
                  }}
                  placeholderStyle={styles.placeholderStyle}
                  selectedTextStyle={styles.dropdownText}
                  itemTextStyle={styles.dropdownItemText}
                />
                {!!errors.vendor && <Text style={styles.err}>{errors.vendor}</Text>}
              </View>

              <View style={styles.col}>
                {/* Supervisor */}
                <Text style={styles.label}>Supervisor <Text style={{ color: "red" }}>*</Text></Text>
                <TextInput placeholderTextColor="#a7a7a7ff"
                  style={styles.input}
                  value={supervisor}
                  editable={false}
                  placeholder="Supervisor Name"
                  disableFullscreenUI={true}
                  cursorColor="rgb(0, 150, 136)"
                />
                {!errors.supervisor == "" && <Text style={styles.err}>{errors.supervisor}</Text>}
              </View>
            </View>











            {/* Receipt Type Row */}
            {(type === "Site" || type === "Plant") && (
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
                      setChalon("");
                      setInvoiceNumber("");
                      setErrors((prev) => ({ ...prev, deliveryChallan: "", invoiceNumber: "", receiptType: "" }));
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
                        value={chalon}
                        editable={!loading}
                        placeholder="Enter DC Number"
                        onChangeText={(text) => {
                          setChalon(text);
                          if (text) setErrors((prev) => ({ ...prev, deliveryChallan: "" }));
                        }}
                        disableFullscreenUI={true}
                        cursorColor="rgb(0, 150, 136)"
                      />
                      {!errors.deliveryChallan == "" && <Text style={styles.err}>{errors.deliveryChallan}</Text>}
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
                      {!errors.invoiceNumber == "" && <Text style={styles.err}>{errors.invoiceNumber}</Text>}
                    </>
                  )}
                </View>
              </View>
            )}

            {/* Submit */}
            {/* <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit}>
            {!loading ? <Text style={styles.submitText}>Submit<ActivityIndicator style={styles.Loader} size="small" color="#fff" /></Text> : <Text style={styles.submitText}>Submit</Text>}
          </TouchableOpacity> */}
            <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit}>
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

// --------------------- STYLES -----------------------

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  dropdownText: {
    fontFamily: "Poppins-Light",
    fontSize: 14,
    color: "#000",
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
  },
  dropdownItemContainer: {
    paddingVertical: 0,
    height: 40,
    justifyContent: "center",
  },
  err: {
    color: "red",
    fontSize: 12,
    marginTop: -10,
    marginBottom: 5,
    marginLeft: 5,
    fontFamily: "Poppins-Light",
  },
  dropdownText: {
    fontFamily: "Poppins-Light",
    fontSize: 14,
    color: "#000",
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
  radioOuter: {
    width: 18,
    height: 18,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "rgb(0, 150, 136)",
    alignItems: "center",
    justifyContent: "center",
  },

  radioInner: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "rgb(0, 150, 136)",
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 15,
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
  iconButton: {
    padding: 5,
    marginLeft: 10,
  },
  Loader: {
    // marginTop: 20,
    marginLeft: 10,
    marginBottom: 5,
  },

  dateRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderColor: "#ccc",
    marginBottom: 20,
  },

  dateText: {
    // marginLeft: 10,
    fontSize: 16,
    // fontWeight: "500",
    fontFamily: "Poppins-Medium",
    color: "#000",
  },

  radioContainer: {
    flexDirection: "row",
    marginBottom: 12,
  },

  radioItem: {
    flexDirection: "row",
    alignItems: "center",
    marginRight: 25,
  },

  radioCircle: {
    width: 18,
    height: 18,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "rgb(0, 150, 136)",
    marginRight: 7,
  },

  radioSelected: {
    backgroundColor: "rgb(0, 150, 136)",
  },

  radioLabel: {
    fontSize: 15,
    fontFamily: "Poppins-Light",
    color: "#000",
    marginLeft: 5,
    marginTop: 4,
  },

  label: {
    // marginBottom: 5,
    fontSize: 14,
    // fontWeight: "500",
    fontFamily: "Poppins-Medium",
    color: "#000",
  },

  dropdown: {
    height: 40,
    borderWidth: 1,
    borderRadius: 8,
    borderColor: "#ccc",
    paddingHorizontal: 10,
    marginBottom: 12,
  },

  input: {
    color: "#000",
    height: 40,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    paddingHorizontal: 10,
    backgroundColor: "#fff",
    fontFamily: "Poppins-Regular",
    includeFontPadding: false,
    marginBottom: 12,
  },
  weightInput: {
    paddingHorizontal: 5,
    fontSize: 13,
    includeFontPadding: false,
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
