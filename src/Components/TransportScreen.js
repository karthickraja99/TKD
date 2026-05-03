import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  useWindowDimensions
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Icon from "react-native-vector-icons/Feather";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Dropdown } from "react-native-element-dropdown";
import { submitTransport, fetchSites } from "../Common/Networking"
import { ActivityIndicator } from 'react-native';
import { useContextValue } from "../Common/Context";
import CustomModal from "./CustomModal";

export default function TransportScreen({ navigation }) {
  const { width } = useWindowDimensions();
  const isTablet = width > 768;
  const { getUsername } = useContextValue()
  const [date, setDate] = useState(new Date());
  const [showPicker, setShowPicker] = useState(false);
  const [showPicker1, setShowPicker1] = useState(false);
  const [balanceamt, setBalanceAmt] = useState("");
  const [pickerMode, setPickerMode] = useState("date");
  const [pickerMode1, setPickerMode1] = useState("time");
  const [loading, setLoading] = useState(false);
  const [alertConfig, setAlertConfig] = useState({ visible: false, type: '', message: '' });
  const [startTime, setStartTime] = useState(null);
  const [endTime, setEndTime] = useState(null);
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date());
  const [timeField, setTimeField] = useState(null); // "start" | "end"
  const [dateField, setDateField] = useState(null); // "standard" | "machineStart" | "machineEnd"
  const [siteList, setSiteList] = useState([]);

  const vehicleTypes = [
    { label: "JCB", value: "JCB" },
    { label: "Poklaine", value: "Poklaine" },
    { label: "Tipper", value: "Tipper" },
    { label: "Bracker", value: "Bracker" },
  ];



  const [form, setForm] = useState({
    site: "",
    vehicleType: "",
    loadCount: "",
    loadWeight: "",
    provider: "",
    vehicleNo: "",
    transportName: "",
    totalAmount: 0,
    advance: 0,
    supervisor: getUsername,
    dcNum: "",
    transporterName: "",
    startReading: 0,
    endReading: 0,
    totalHrs: "",
    BalanceAmt: "",
    dayNight: "",
    totalReading: 0,
    grossWeight: "",
    tareWeight: "",
    netWeight: "",
    numberOfDays: "0",
    gst: "",
    invoiceNumber: "",
    rate: "",
    receiptType: "",
  });

  const receiptTypeList = [
    { label: "DC Number", value: "DC Number" },
    { label: "Invoice Number", value: "Invoice Number" },
  ];
  const providerOptions = [
    { label: "TKD", value: "TKD" },
    { label: "Rent", value: "Rent" },
  ];

  const dayNightOptions = [
    { label: "Day", value: "Day" },
    { label: "Night", value: "Night" },
  ]

  const [error, setError] = useState({
    dcNumErr: "",
    vehicleTypeErr: "",
    dayNightErr: "",
    startReadingErr: "",
    endReadingErr: "",
    providerErr: "",
    vehicleNoErr: "",
    transporterNameErr: "",
    totalAmountErr: "",
    advanceErr: "",
    supervisorErr: "",
    siteErr: "",
    loadCountErr: "",
    loadWeightErr: "",
    transportNameErr: "",
    totalHrsErr: "",
    BalanceAmtErr: "",
    grosswgtErr: "",
    tarewgtErr: "",
    netwgtErr: "",
    gstErr: "",
    invoiceNumberErr: "",
    receiptTypeErr: "",
    startDateErr: "",
    endDateErr: "",
    startTimeErr: "",
    endTimeErr: "",

  })
  const buildTimeObject = (dateObj) => {
    return {
      hour: dateObj.getHours() || 0,
      minute: dateObj.getMinutes() || 0,
      second: dateObj.getSeconds() || 0,
      nano: 0,
    };
  };
  const buildTimeObject1 = (time) => {
    const { hour = 0, minute = 0, second = 0 } = buildTimeObject(time);

    return [
      String(hour).padStart(2, "0"),
      String(minute).padStart(2, "0"),
      String(second).padStart(2, "0")
    ].join(":");
  }
  const formatTime = (date) => {
    const d = new Date(date);
    let h = d.getHours();
    let m = String(d.getMinutes()).padStart(2, "0");
    const ampm = h >= 12 ? "PM" : "AM";
    h = h % 12 || 12;
    return `${h}:${m}:00`;
  };
  const buildPayload = () => {
    return {


      transportName: form.vehicleType || "",
      date: new Date(date).toLocaleDateString('en-CA'),
      dcNumber: form.dcNum || "",
      site: String(form.site || ""),
      vehicleType: form.vehicleType || "",
      vehicleProvider: form.provider || "",
      transporterName: form.provider === "TKD" ? "TKD" : String(form.transporterName || ""),
      startingReading: String(form.startReading || ""),
      endingReading: String(form.endReading || ""),
      totalHours: form.totalHrs || "",
      totalAmount: Number(form.totalAmount || 0),
      advance: Number(form.advance || 0),
      balance: Number(balanceamt || 0),
      supervisorName: form.supervisor || "",
      timeIn: startTime ? buildTimeObject1(startTime) : null,
      timeOut: endTime ? buildTimeObject1(endTime) : null,
      hours: String(form.totalHrs || ""),
      dayNight: String(form.dayNight || ""),
      vechileNo: form.vehicleNo || "",
      totalReading: Number(form.endReading) - Number(form.startReading) || "",
      shiftType: form.dayNight || "",
      startDate: (form.vehicleType === "Bracker" || form.vehicleType === "Poklaine") ? new Date(startDate).toLocaleDateString('en-CA') : new Date(date).toLocaleDateString('en-CA'),
      endDate: (form.vehicleType === "Bracker" || form.vehicleType === "Poklaine") ? new Date(endDate).toLocaleDateString('en-CA') : new Date(date).toLocaleDateString('en-CA'),
      numberOfDays: form.numberOfDays || "",
      numberOfLoads: form.loadCount || "",
      grossWeight: form.grossWeight || "",
      tareWeight: form.tareWeight || "",
      netWeight: form.netWeight || "",
      sites: form.site || "",
      gstNumber: "",
      invoiceNumber: form.invoiceNumber || "",
      gstPercentage: form.gst || "",

    };
  };

  useEffect(() => {
    const loadSites = async () => {
      try {
        const data = await fetchSites();
        if (data && Array.isArray(data)) {
          setSiteList(data.map((item) => ({ label: item.value, value: item.value })));
        }
      } catch (err) {
        console.error("Failed to load sites", err);
      }
    };
    loadSites();
  }, []);

  useEffect(() => {
    const hrs = parseFloat(form.totalHrs) || 0;
    if (hrs > 0) {
      const days = Math.ceil(hrs / 23);
      setForm((prev) => ({ ...prev, numberOfDays: String(days) }));
    } else {
      setForm((prev) => ({ ...prev, numberOfDays: "0" }));
    }
  }, [form.totalHrs]);


  // useEffect(() => {
  //   // if (form.vehicleType === "Poklaine") {
  //     const hrs = calculateTotalHours(startTime, endTime);
  //     setForm((prev) => ({ ...prev, totalHrs: hrs }));
  //   // }
  // }, [startTime, endTime, form.vehicleType]);


  const openTimePicker = (field) => {
    setTimeField(field);
    setPickerMode("time");
    setShowPicker1(true);
  };

  const openMachineDatePicker = (field) => {
    setDateField(field);
    setPickerMode("date");
    setShowPicker(true);
  };

  const calculateTotalHours = (start, end) => {
    if (!start || !end) return "0.00";

    const diffMs = end.getTime() - start.getTime();
    if (diffMs <= 0) return "0.00";

    const totalMinutes = Math.floor(diffMs / (1000 * 60));

    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;

    const formattedMinutes = minutes < 10 ? `0${minutes}` : minutes;

    return `${hours}.${formattedMinutes}`; // ex: 2.30
  };



  // const handleSubmit = async () => {
  //   console.log("startTime",startTime)
  //   console.log("Endtime",endTime)
  //   console.log("submitTransport", form.vehicleType,form.transportName,form.totalAmount,form.advance,form.supervisor,form.dcNum,form.transporterName,form.startReading,form.endReading,form.totalHrs)
  //   if(!form.vehicleType||!form.transportName||!form.totalAmount||!form.advance||!form.supervisor||!form.dcNum||!form.startReading||!form.endReading||!form.totalHrs||!form.provider||!form.vehicleNo){
  //     console.log("submitTransport ---- form.vehicleType", form.vehicleType)
  //     setError(prevState => ({
  //       ...prevState,
  //   // siteErr:!form.site&&"*Required Field",

  //   dcNumErr:!form.dcNum&&"*Required Field",
  //   vehicleTypeErr:!form.vehicleType&&"*Required Field",
  //   dayNightErr:form.vehicleType!="Tipper"?!form.dayNight&&"*Required Field":"",
  //   startReadingErr:!form.startReading&&"*Required Field",
  //   endReadingErr:!form.endReading&&"*Required Field",
  //   loadCountErr:form.vehicleType=="Tipper"?!form.loadCount&&"*Required Field":"",
  //   loadWeightErr:form.vehicleType=="Tipper"?!form.loadWeight&&"*Required Field":"",
  //   providerErr:!form.provider&&"*Required Field",
  //   vehicleNoErr:!form.vehicleNo&&"*Required Field",
  //   transporterNameErr:form.provider!="TKD" && !form.transporterName&&"*Required Field",
  //   totalAmountErr:!form.totalAmount&&"*Required field",
  //   advanceErr:!form.advance&&"*Required Field",

  //   grosswgtErr:form.vehicleType=="Tipper"?!form.grossWeight&&"*Required Field":"",
  //   tarewgtErr:form.vehicleType=="Tipper"?!form.tareWeight&&"*Required Field":"",
  //   netwgtErr:form.vehicleType=="Tipper"?!form.netWeight&&"*Required Field":"",
  //   supervisorErr:!form.supervisor&&"*Required Field",
  //   totalHrsErr:form.vehicleType!="Tipper"?!form.totalHrs&&"*Required Field":"",

  //     }));
  //         console.log("error mg",dcNumErr,vehicleTypeErr,dayNightErr, startReadingErr, endReadingErr,loadCountErr, loadWeightErr, providerErr, vehicleNoErr, transporterNameErr, totalAmountErr, advanceErr, grosswgtErr, tarewgtErr, netwgtErr, supervisorErr, totalHrsErr)
  //     return ;
  //   }
  //   setLoading(true)
  //   const payload = buildPayload();
  //   console.log("payload",payload)
  //   const res = await submitTransport(payload)
  //   setLoading(false)

  //   console.log("res",res)
  //   setForm({site: "",
  //   vehicleType: "",
  //   loadCount: "",
  //   loadWeight: "",
  //   provider: "",
  //   vehicleNo: "",
  //   transportName: "",
  //   totalAmount: "",
  //   advance: "",
  //   supervisor: "",
  //   dcNum:"",
  //   transporterName:"",
  //   startReading:"",
  //   endReading:"",
  //   totalHrs:"",
  //   BalanceAmt:"",
  // })
  // setStartTime("")
  // setEndTime("")

  // };


  // const validateForm = () => {
  //   const errors = {};

  //   if (!form.vehicleType) errors.vehicleTypeErr = "*Required Field";
  //   // if (!form.transportName) errors.transportNameErr = "*Required Field";
  //   // if (form.provider == "Rent" && !form.transportName)
  //   //   errors.transportNameErr = "*Required Field";
  //   if (!form.supervisor) errors.supervisorErr = "*Required Field";
  //   if (!form.dcNum) errors.dcNumErr = "*Required Field";

  //   if (form.startReading == "") errors.startReadingErr = "*Required Field";
  //   if (form.endReading == "") errors.endReadingErr = "*Required Field";

  //   if (form.vehicleType != "Tipper" && !form.dayNight)
  //     errors.dayNightErr = "*Required Field";

  //   if (form.vehicleType != "Tipper" && !form.totalHrs)
  //     errors.totalHrsErr = "*Required Field";

  //   if (form.vehicleType == "Tipper") {
  //     if (!form.loadCount) errors.loadCountErr = "*Required Field";
  //     if (!form.loadWeight) errors.loadWeightErr = "*Required Field";
  //     if (!form.grossWeight) errors.grosswgtErr = "*Required Field";
  //     if (!form.tareWeight) errors.tarewgtErr = "*Required Field";
  //   }

  //   if (!form.provider) errors.providerErr = "*Required Field";
  //   if (!form.vehicleNo) errors.vehicleNoErr = "*Required Field";

  //   if (form.provider == "Rent") {
  //     if (!form.transporterName) errors.transporterNameErr = "*Required Field";
  //     if (!startTime) errors.startTimeErr = "*Required Field";
  //     if (!endTime) errors.endTimeErr = "*Required Field";
  //   }

  //   if (form.totalAmount == "" || form.totalAmount === null)
  //     errors.totalAmountErr = "*Required Field";

  //   if (!form.gst) errors.gstErr = "*Required Field";
  //   if (!form.invoiceNumber) errors.invoiceNumberErr = "*Required Field";

  //   // if (form.advance == "" || form.advance === null)
  //   //   errors.advanceErr = "*Required Field";

  //   console.log("Validation errors:", errors);
  //   setError(errors);

  //   return Object.values(errors).every(e => e === "");
  // };

  const validateForm = () => {
    const errors = {
      dcNumErr: "",
      vehicleTypeErr: "",
      dayNightErr: "",
      startReadingErr: "",
      endReadingErr: "",
      providerErr: "",
      vehicleNoErr: "",
      transporterNameErr: "",
      totalAmountErr: "",
      advanceErr: "",
      supervisorErr: "",
      siteErr: "",
      loadCountErr: "",
      loadWeightErr: "",
      transportNameErr: "",
      totalHrsErr: "",
      BalanceAmtErr: "",
      grosswgtErr: "",
      tarewgtErr: "",
      netwgtErr: "",
      gstErr: "",
      invoiceNumberErr: "",
      receiptTypeErr: ""
    };

    if (!form.vehicleType) errors.vehicleTypeErr = "*Required Field";
    if (!form.supervisor) errors.supervisorErr = "*Required Field";

    if (!form.receiptType) {
      errors.receiptTypeErr = "*Required Field";
    } else if (form.receiptType === "DC Number" && !form.dcNum) {
      errors.dcNumErr = "*Required Field";
    } else if (form.receiptType === "Invoice Number" && !form.invoiceNumber) {
      errors.invoiceNumberErr = "*Required Field";
    }

    // if (form.startReading == "") errors.startReadingErr = "*Required Field";
    // if (form.endReading == "") errors.endReadingErr = "*Required Field";

    if (form.vehicleType != "Tipper" && form.vehicleType != "Poklaine" && form.vehicleType != "Bracker" && !form.dayNight)
      errors.dayNightErr = "*Required Field";

    if (form.vehicleType != "Tipper" && form.vehicleType != "Poklaine" && form.vehicleType != "Bracker" && !form.totalHrs)
      errors.totalHrsErr = "*Required Field";

    if (!form.provider) errors.providerErr = "*Required Field";
    // if (!form.vehicleNo) errors.vehicleNoErr = "*Required Field";

    if (form.provider !== "TKD" && !form.transporterName) {
      errors.transporterNameErr = "*Required Field";
    }

    if (form.provider == "Rent" && form.vehicleType !== "Tipper") {
      // startTime and endTime are now optional
    }

    if (form.vehicleType === "Bracker" || form.vehicleType === "Poklaine") {
      if (!startDate) errors.startDateErr = "*Required Field";
      if (!endDate) errors.endDateErr = "*Required Field";
      // startTime and endTime are now optional
    }

    if (!form.totalAmount) errors.totalAmountErr = "*Required Field";

    // ✅ Explicitly assigning empty string or error string to be absolutely certain
    // errors.gstErr = (!form.gst || String(form.gst).trim() === "") ? "*Required Field" : "";
    // errors.invoiceNumberErr = (!form.invoiceNumber || String(form.invoiceNumber).trim() === "") ? "*Required Field" : "";

    setError(errors);

    return Object.values(errors).every(e => e === "");
  };

  const handleSubmit = async () => {


    // const hasError =
    //   !form.vehicleType ||
    //   !form.transportName ||
    //   !form.supervisor ||
    //   !form.dcNum ||
    //   form.startReading === "" ||
    //   form.endReading === "" ||
    //   !form.provider ||
    //   !form.vehicleNo ||
    //   (form.totalAmount === "" || form.totalAmount === null) ||
    //   (form.advance === "" || form.advance === null) ||
    //   (form.vehicleType !== "Tipper" && !form.dayNight) ||
    //   (form.vehicleType !== "Tipper" && !form.totalHrs) ||
    //   (form.vehicleType === "Tipper" && (!form.loadCount || !form.loadWeight)) ||
    //   (form.vehicleType === "Tipper" &&
    //     (!form.grossWeight || !form.tareWeight || !form.netWeight)) ||
    //   (form.provider !== "TKD" && !form.transporterName);

    // if (hasError) {
    //   setError(prev => ({
    //     ...prev,

    //     vehicleTypeErr: !form.vehicleType && "*Required Field",
    //     transportNameErr: !form.transportName && "*Required Field", // ✅ FIX
    //     dcNumErr: !form.dcNum && "*Required Field",
    //     supervisorErr: !form.supervisor && "*Required Field",

    //     startReadingErr:
    //       (form.startReading === "" || form.startReading === null) &&
    //       "*Required Field",

    //     endReadingErr:
    //       (form.endReading === "" || form.endReading === null) &&
    //       "*Required Field",

    //     dayNightErr:
    //       form.vehicleType !== "Tipper" && !form.dayNight && "*Required Field",

    //     totalHrsErr:
    //       form.vehicleType !== "Tipper" && !form.totalHrs && "*Required Field",

    //     loadCountErr:
    //       form.vehicleType === "Tipper" && !form.loadCount && "*Required Field",

    //     loadWeightErr:
    //       form.vehicleType === "Tipper" && !form.loadWeight && "*Required Field",

    //     grosswgtErr:
    //       form.vehicleType === "Tipper" && !form.grossWeight && "*Required Field",

    //     tarewgtErr:
    //       form.vehicleType === "Tipper" && !form.tareWeight && "*Required Field",

    //     netwgtErr:
    //       form.vehicleType === "Tipper" && !form.netWeight && "*Required Field",

    //     providerErr: !form.provider && "*Required Field",
    //     vehicleNoErr: !form.vehicleNo && "*Required Field",

    //     transporterNameErr:
    //       form.provider !== "TKD" && !form.transporterName && "*Required Field",

    //     totalAmountErr:
    //       (form.totalAmount === "" || form.totalAmount === null) &&
    //       "*Required Field",

    //     advanceErr:
    //       (form.advance === "" || form.advance === null) &&
    //       "*Required Field",
    //   }));
    //       console.log("Error tttt", error.totalHrsErr, error.supervisorErr,error.netwgtErr, error.tarewgtErr, error.grosswgtErr, error.advanceErr, error.totalAmountErr, error.transporterNameErr, error.vehicleNoErr, error.providerErr, error.loadWeightErr, error.loadCountErr, error.dcNumErr,
    //       error.vehicleTypeErr,
    //       error.dayNightErr,
    //       error.startReadingErr,
    //       error.endReadingErr,)
    //   return;
    // }


    if (!validateForm()) return;


    try {
      setLoading(true);
      const payload = buildPayload();
      const res = await submitTransport(payload);
      setLoading(false);
      const successMessage = res && res.message ? res.message : "Transport Entry Successful";
      setAlertConfig({ visible: true, type: 'success', message: successMessage });

      setForm({
        site: "",
        vehicleType: "",
        loadCount: "",
        loadWeight: "",
        provider: "",
        vehicleNo: "",
        transportName: "",
        totalAmount: "",
        advance: "",
        supervisor: "",
        dcNum: "",
        transporterName: "",
        startReading: "",
        endReading: "",
        totalHrs: "",
        BalanceAmt: "",
        gst: "",
        invoiceNumber: "",
        receiptType: "",
      });

      setStartTime("");
      setEndTime("");
      setStartDate(new Date());
      setEndDate(new Date());
      setDate(new Date());
      setError({});
    } catch (err) {
      setLoading(false);
      setAlertConfig({ visible: true, type: 'error', message: err.message || "Failed to submit transport entry" });
    }
  };




  return (
    <SafeAreaView style={styles.container}>

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-left" size={22} color="#fff" />
        </TouchableOpacity>

        <Text style={styles.title}>Transport</Text>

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

            {/* Date Row */}
            <View>
              <TouchableOpacity
                style={styles.dateRow}
                onPress={() => {
                  if (!loading) {
                    setDateField("standard");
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
            </View>



            {showPicker && (
              <DateTimePicker
                value={date}
                mode={pickerMode}
                display="default"
                maximumDate={dateField === "standard" ? new Date() : undefined} // ✅ disables future dates only for standard entry date
                onChange={(event, selectedDate) => {
                  if (event?.type === "dismissed") {
                    setShowPicker(false);
                    return;
                  }

                  if (selectedDate) {
                    if (pickerMode === "date") {
                      if (dateField === "machineStart") {
                        setStartDate(selectedDate);
                        setError((prev) => ({ ...prev, startDateErr: "" }));
                        if (endDate && selectedDate > endDate) {
                          setEndDate(selectedDate);
                        }
                      } else if (dateField === "machineEnd") {
                        if (startDate && selectedDate < startDate) {
                          setAlertConfig({ visible: true, type: 'error', message: "End date cannot be earlier than start date" });
                        } else {
                          setEndDate(selectedDate);
                          setError((prev) => ({ ...prev, endDateErr: "" }));
                        }
                      } else {
                        const newDate = new Date(date);
                        newDate.setFullYear(
                          selectedDate.getFullYear(),
                          selectedDate.getMonth(),
                          selectedDate.getDate()
                        );
                        setDate(newDate);
                      }
                      setShowPicker(false);
                    } else {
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
                disableFullscreenUI={true}
                cursorColor="rgb(0, 150, 136)"
              />
            )}
            {/* <Text style={styles.label}>Transport Name</Text>
          <TextInput
            style={styles.input}
            value={form.transportName}
            placeholder="Transport Name"
          onChangeText={(t) => setForm({ ...form, transportName: t })}
            disableFullscreenUI={true}
            cursorColor="rgb(0, 150, 136)"
          />
        {!error.transportNameErr==""&&<Text style={styles.err}>{error.transportNameErr}</Text>} */}



            <View style={styles.row}>

              <View style={styles.col}>
                <Text style={styles.label}>Site Code</Text>
                <Dropdown
                  style={styles.input}
                  data={siteList}
                  labelField="label"
                  valueField="value"
                  placeholder="Select"
                  value={form.site}
                  disable={loading}
                  onChange={(item) => {
                    setForm({ ...form, site: item.value });
                    if (item.value) setError((prev) => ({ ...prev, siteErr: "" }));
                  }}
                  placeholderStyle={styles.placeholderStyle}
                  selectedTextStyle={styles.dropdownText}
                  itemTextStyle={styles.dropdownItemText}
                />
                {!!error.siteErr && <Text style={styles.err}>{error.siteErr}</Text>}
              </View>
              <View style={styles.col}>
                <Text style={styles.label}>GST(%)</Text>
                <TextInput placeholderTextColor="#a7a7a7ff"
                  style={styles.input}
                  value={form.gst}
                  editable={!loading}
                  placeholder="GST(%)"
                  keyboardType="numeric"
                  onChangeText={(t) => {
                    const sanitized = t.replace(/[^0-9.]/g, '');
                    const parts = sanitized.split('.');
                    const finalValue = parts.length > 2 ? `${parts[0]}.${parts.slice(1).join('')}` : sanitized;
                    setForm({ ...form, gst: finalValue });
                    if (finalValue) setError((prev) => ({ ...prev, gstErr: "" }));
                  }}
                  disableFullscreenUI={true}
                  cursorColor="rgb(0, 150, 136)"
                />
              </View>

            </View>

            <Text style={styles.label}>Vehicle Type <Text style={{ color: "red" }}>*</Text></Text>
            <Dropdown
              style={styles.input}
              data={vehicleTypes}
              labelField="label"
              valueField="value"
              placeholder="Select"
              value={form.vehicleType}
              disable={loading}
              onChange={item => {
                setForm({ ...form, vehicleType: item.value });
                if (item.value) setError((prev) => ({ ...prev, vehicleTypeErr: "" }));
              }}
              placeholderStyle={styles.placeholderStyle}
              selectedTextStyle={styles.dropdownText}
              itemTextStyle={styles.dropdownItemText}
            />
            {!!error.vehicleTypeErr && <Text style={styles.err}>{error.vehicleTypeErr}</Text>}

            <>
              {(
                form.vehicleType === "JCB"
              ) && (
                  <>
                    <View style={styles.row}>
                      <View style={styles.col}>
                        <Text style={styles.label}>Hours <Text style={{ color: "red" }}>*</Text></Text>
                        <TextInput placeholderTextColor="#a7a7a7ff"
                          style={[styles.input,]}
                          value={form.totalHrs}
                          editable={!loading}
                          keyboardType="numeric"
                          placeholder="Hours"
                          onChangeText={(t) => {
                            const sanitized = t.replace(/[^0-9.]/g, '');
                            const parts = sanitized.split('.');
                            const finalValue = parts.length > 2 ? `${parts[0]}.${parts.slice(1).join('')}` : sanitized;
                            setForm({ ...form, totalHrs: finalValue });
                            if (finalValue) setError((prev) => ({ ...prev, totalHrsErr: "" }));
                          }}
                          disableFullscreenUI={true}
                          cursorColor="rgb(0, 150, 136)"
                        />
                        {!!error.totalHrsErr && (
                          <Text style={styles.err}>{error.totalHrsErr}</Text>
                        )}
                      </View>


                      <View style={styles.col}>
                        <Text style={styles.label}>Day/Night <Text style={{ color: "red" }}>*</Text></Text>
                        <Dropdown
                          style={styles.input}
                          data={dayNightOptions}
                          labelField="label"
                          valueField="value"
                          placeholder="Select"
                          value={form.dayNight}
                          disable={loading}
                          onChange={(item) => {
                            setForm({ ...form, dayNight: item.value });
                            if (item.value) setError((prev) => ({ ...prev, dayNightErr: "" }));
                          }}
                          placeholderStyle={styles.placeholderStyle}
                          selectedTextStyle={styles.dropdownText}
                          itemTextStyle={styles.dropdownItemText}
                        />
                        {!!error.dayNightErr && <Text style={styles.err}>{error.dayNightErr}</Text>}
                      </View>

                    </View>
                  </>
                )}
            </>
            {/* {form.vehicleType!="JCB" && form.vehicleType!="Poklaine" && form.vehicleType!="Bracker" &&
        <>
            <Text style={styles.label}>Total Hours</Text>
    <TextInput
      style={[styles.input,]}
      value={form.totalHrs}
      // editable={false}
      keyboardType="numeric"
      placeholder="Total Hours"
      onChangeText={(t) => setForm({ ...form, totalHrs: t })}
    />
    {error.totalHrsErr !== "" && (
      <Text style={styles.err}>{error.totalHrsErr}</Text>
    )}
    </>
  } */}

            {/* {form.vehicleType=="Tipper" &&
        <>
            <Text style={styles.label}>{"No of Load(s)"}</Text>
    <TextInput
      style={[styles.input,]}
      value={form.noofLoads}
      // editable={false}
      keyboardType="numeric"
      placeholder="No of Load(s)"
      onChangeText={(t) => setForm({ ...form, noofLoads: t })}
    />
    {error.noofLoads !== "" && (
      <Text style={styles.err}>{error.noofLoads}</Text>
    )}
    </>
  } */}


            {form.vehicleType === "Tipper" && (
              <>
                <View style={styles.row}>
                  <View style={styles.col}>
                    <Text style={styles.label}>No of Load(s) </Text>
                    <TextInput placeholderTextColor="#a7a7a7ff"
                      style={styles.input}
                      keyboardType="numeric"
                      placeholder="No of Load(s)"
                      value={form.loadCount}
                      editable={!loading}
                      onChangeText={(t) => {
                        const sanitized = t.replace(/[^0-9.]/g, '');
                        const parts = sanitized.split('.');
                        const finalValue = parts.length > 2 ? `${parts[0]}.${parts.slice(1).join('')}` : sanitized;
                        setForm({ ...form, loadCount: finalValue });
                        if (finalValue) setError((prev) => ({ ...prev, loadCountErr: "" }));
                      }}
                      disableFullscreenUI={true}
                      cursorColor="rgb(0, 150, 136)"
                    />
                    {!!error.loadCountErr && <Text style={styles.err}>{error.loadCountErr}</Text>}
                  </View>

                  <View style={styles.col}>
                    <Text style={styles.label}>No of Day(s)</Text>
                    <TextInput placeholderTextColor="#a7a7a7ff"
                      style={styles.input}
                      keyboardType="numeric"
                      placeholder="No of Day(s)"
                      value={form.numberOfDays}
                      editable={!loading}
                      onChangeText={(t) => {
                        const sanitized = t.replace(/[^0-9.]/g, '');
                        const parts = sanitized.split('.');
                        const finalValue = parts.length > 2 ? `${parts[0]}.${parts.slice(1).join('')}` : sanitized;
                        setForm({ ...form, numberOfDays: finalValue });
                      }}
                      disableFullscreenUI={true}
                      cursorColor="rgb(0, 150, 136)"
                    />
                  </View>
                </View>
                <View style={styles.row}>
                  {/* Gross Weight */}
                  <View style={{ flex: 1, marginRight: 5 }}>
                    <Text style={styles.label}>Gross Wt. </Text>
                    <TextInput placeholderTextColor="#a7a7a7ff"
                      style={[styles.input, styles.weightInput]}
                      keyboardType="numeric"
                      value={form.grossWeight}
                      editable={!loading}
                      placeholder="Gross Wt."
                      onChangeText={(text) => {
                        const sanitized = text.replace(/[^0-9.]/g, '');
                        const parts = sanitized.split('.');
                        const finalValue = parts.length > 2 ? `${parts[0]}.${parts.slice(1).join('')}` : sanitized;

                        setForm((prev) => {
                          const gross = Number(finalValue) || 0;
                          const tare = Number(prev.tareWeight) || 0;

                          return {
                            ...prev,
                            grossWeight: finalValue,
                            netWeight: gross - tare,
                          };
                        });
                        setError((prev) => ({ ...prev, grosswgtErr: "" }));
                      }}
                      disableFullscreenUI={true}
                      cursorColor="rgb(0, 150, 136)"
                    />
                    {!!error.grosswgtErr && (
                      <Text style={styles.err}>{error.grosswgtErr}</Text>
                    )}
                  </View>

                  {/* Tare Weight */}
                  <View style={{ flex: 1, marginRight: 5 }}>
                    <Text style={styles.label}>Tare Wt. </Text>
                    <TextInput placeholderTextColor="#a7a7a7ff"
                      style={[styles.input, styles.weightInput]}
                      keyboardType="numeric"
                      value={form.tareWeight}
                      editable={!loading}
                      placeholder="Tare Wt."
                      onChangeText={(text) => {
                        const sanitized = text.replace(/[^0-9.]/g, '');
                        const parts = sanitized.split('.');
                        const finalValue = parts.length > 2 ? `${parts[0]}.${parts.slice(1).join('')}` : sanitized;

                        setForm((prev) => {
                          const tare = Number(finalValue) || 0;
                          const gross = Number(prev.grossWeight) || 0;

                          return {
                            ...prev,
                            tareWeight: finalValue,
                            netWeight: gross - tare,
                          };
                        });
                        setError((prev) => ({ ...prev, tarewgtErr: "" }));
                      }}
                      disableFullscreenUI={true}
                      cursorColor="rgb(0, 150, 136)"
                    />
                    {!!error.tarewgtErr && (
                      <Text style={styles.err}>{error.tarewgtErr}</Text>
                    )}
                  </View>

                  {/* Net Weight */}
                  <View style={{ flex: 1 }}>
                    <Text style={styles.label}>Net Wt.</Text>
                    <TextInput placeholderTextColor="#a7a7a7ff"
                      style={[styles.input, styles.weightInput]}
                      value={String(form.netWeight ?? "")}
                      editable={false}
                      placeholder="Net Wt."
                      disableFullscreenUI={true}
                      cursorColor="rgb(0, 150, 136)"
                    />
                    {!!error.netwgtErr && (
                      <Text style={styles.err}>{error.netwgtErr}</Text>
                    )}
                  </View>
                </View>


              </>
            )}





            {/* Machine Specific Fields for Bracker/Poklaine */}
            {(form.vehicleType === "Bracker" || form.vehicleType === "Poklaine") && (
              <View>
                <View style={styles.row}>
                  <View style={styles.col}>
                    <Text style={styles.label}>Start Date</Text>
                    <TouchableOpacity
                      style={[styles.input, { flexDirection: "row", alignItems: "center" }]}
                      onPress={() => !loading && openMachineDatePicker("machineStart")}
                      disabled={loading}
                    >
                      <Icon name="calendar" size={20} color="rgb(0, 150, 136)" style={{ marginRight: 8 }} />
                      <Text style={{ color: "#828080ff", fontFamily: "Poppins-Light" }}>
                        {startDate.toDateString()}
                      </Text>
                    </TouchableOpacity>
                    {!!error.startDateErr && <Text style={styles.err}>{error.startDateErr}</Text>}
                  </View>

                  <View style={styles.col}>
                    <Text style={styles.label}>Start Time</Text>
                    <TouchableOpacity
                      style={[styles.input, { flexDirection: "row", alignItems: "center" }]}
                      onPress={() => !loading && openTimePicker("start")}
                      disabled={loading}
                    >
                      <Icon name="clock" size={20} color="rgb(0, 150, 136)" style={{ marginRight: 8 }} />
                      <Text style={{ color: "#828080ff", fontFamily: "Poppins-Light" }}>
                        {startTime ? startTime.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "Start Time"}
                      </Text>
                    </TouchableOpacity>
                    {!!error.startTimeErr && <Text style={styles.err}>{error.startTimeErr}</Text>}
                  </View>
                </View>

                <View style={styles.row}>
                  <View style={styles.col}>
                    <Text style={styles.label}>End Date</Text>
                    <TouchableOpacity
                      style={[styles.input, { flexDirection: "row", alignItems: "center" }]}
                      onPress={() => !loading && openMachineDatePicker("machineEnd")}
                      disabled={loading}
                    >
                      <Icon name="calendar" size={20} color="rgb(0, 150, 136)" style={{ marginRight: 8 }} />
                      <Text style={{ color: "#828080ff", fontFamily: "Poppins-Light" }}>
                        {endDate.toDateString()}
                      </Text>
                    </TouchableOpacity>
                    {!!error.endDateErr && <Text style={styles.err}>{error.endDateErr}</Text>}
                  </View>

                  <View style={styles.col}>
                    <Text style={styles.label}>End Time</Text>
                    <TouchableOpacity
                      style={[styles.input, { flexDirection: "row", alignItems: "center" }]}
                      onPress={() => !loading && openTimePicker("end")}
                      disabled={loading}
                    >
                      <Icon name="clock" size={20} color="rgb(0, 150, 136)" style={{ marginRight: 8 }} />
                      <Text style={{ color: "#828080ff", fontFamily: "Poppins-Light" }}>
                        {endTime ? endTime.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "End Time"}
                      </Text>
                    </TouchableOpacity>
                    {!!error.endTimeErr && <Text style={styles.err}>{error.endTimeErr}</Text>}
                  </View>
                </View>

                <Text style={styles.label}>No of Day(s)</Text>
                <TextInput
                  placeholderTextColor="#a7a7a7ff"
                  style={[styles.input, { backgroundColor: '#f0f0f0' }]}
                  value={form.numberOfDays}
                  editable={false}
                  disableFullscreenUI={true}
                  cursorColor="rgb(0, 150, 136)"
                />
              </View>
            )}

            {form.vehicleType !== "Tipper" && (
              <View style={styles.row}>
                <View style={styles.col}>
                  <Text style={styles.label}>Start Reading</Text>
                  <TextInput placeholderTextColor="#a7a7a7ff"
                    style={[styles.input, styles.weightInput]}
                    keyboardType="numeric"
                    placeholder="Start Reading"
                    value={form.startReading}
                    editable={!loading}
                    onChangeText={(t) => {
                      const sanitized = t.replace(/[^0-9.]/g, '');
                      const parts = sanitized.split('.');
                      const finalValue = parts.length > 2 ? `${parts[0]}.${parts.slice(1).join('')}` : sanitized;

                      setForm((prev) => ({
                        ...prev,
                        startReading: finalValue,
                        totalReading:
                          Number(prev.endReading || 0) - Number(finalValue || 0),
                      }));
                      setError((prev) => ({ ...prev, startReadingErr: "" }));
                    }}
                    disableFullscreenUI={true}
                    cursorColor="rgb(0, 150, 136)"
                  />
                </View>

                <View style={styles.col}>
                  <Text style={styles.label}>End Reading</Text>
                  <TextInput placeholderTextColor="#a7a7a7ff"
                    style={[styles.input, styles.weightInput]}
                    keyboardType="numeric"
                    placeholder="End Reading"
                    value={form.endReading}
                    editable={!loading}
                    onChangeText={(t) => {
                      const sanitized = t.replace(/[^0-9.]/g, '');
                      const parts = sanitized.split('.');
                      const finalValue = parts.length > 2 ? `${parts[0]}.${parts.slice(1).join('')}` : sanitized;

                      setForm((prev) => ({
                        ...prev,
                        endReading: finalValue,
                        totalReading:
                          Number(finalValue || 0) - Number(prev.startReading || 0),
                      }));
                      setError((prev) => ({ ...prev, endReadingErr: "" }));
                    }}
                    disableFullscreenUI={true}
                    cursorColor="rgb(0, 150, 136)"
                  />
                </View>

                <View style={styles.col}>
                  <Text style={styles.label}>Total Reading</Text>
                  <TextInput placeholderTextColor="#a7a7a7ff"
                    style={[styles.input, styles.weightInput]}
                    keyboardType="numeric"
                    placeholder="Total Reading"
                    value={String(form.totalReading ?? "")}
                    editable={false}
                    disableFullscreenUI={true}
                    cursorColor="rgb(0, 150, 136)"
                  />
                </View>
              </View>
            )}

            {/* VEHICLE PROVIDER */}
            <View style={styles.row}>
              <View style={styles.col}>
                <Text style={styles.label}>Vehicle Provider <Text style={{ color: "red" }}>*</Text></Text>
                <Dropdown
                  style={styles.dropdown}
                  data={providerOptions}
                  labelField="label"
                  valueField="value"
                  placeholder="Select"
                  value={form.provider}
                  disable={loading}
                  onChange={(item) => {
                    setForm({
                      ...form,
                      provider: item.value,
                      transporterName: item.value === "TKD" ? "TKD" : ""
                    });
                    if (item.value) setError((prev) => ({ ...prev, providerErr: "" }));
                    if (item.value === "TKD") setError((prev) => ({ ...prev, transporterNameErr: "" }));
                  }}
                  placeholderStyle={styles.placeholderStyle}
                  selectedTextStyle={styles.dropdownText}
                  itemTextStyle={styles.dropdownItemText}
                />
                {!!error.providerErr && (
                  <Text style={styles.err}>{error.providerErr}</Text>
                )}
              </View>

              <View style={styles.col}>
                <Text style={styles.label}>Vehicle Number</Text>
                <TextInput placeholderTextColor="#a7a7a7ff"
                  placeholder="Vehicle Number"
                  style={styles.input}
                  value={form.vehicleNo}
                  editable={!loading}
                  onChangeText={(t) => {
                    setForm({ ...form, vehicleNo: t });
                    if (t) setError((prev) => ({ ...prev, vehicleNoErr: "" }));
                  }}
                  autoCapitalize="characters"
                  disableFullscreenUI={true}
                  cursorColor="rgb(0, 150, 136)"
                />
                {!!error.vehicleNoErr && (
                  <Text style={styles.err}>{error.vehicleNoErr}</Text>
                )}
              </View>
            </View>


            {/* {(form.provider === "Rent" && form.vehicleType !== "Bracker" && form.vehicleType !== "Poklaine" && form.vehicleType !== "Tipper") && (
            <View style={styles.row}>
              <View style={styles.col}>
                <Text style={styles.label}>Start Time</Text>

                <TouchableOpacity
                  style={[styles.input, { flexDirection: "row", alignItems: "center" }]}
                  onPress={() => !loading && openTimePicker("start")}
                  disabled={loading}
                >
                  <Icon
                    name="clock"
                    size={20}
                    color="rgb(0, 150, 136)"
                    style={{ marginRight: 8 }}
                    disableFullscreenUI={true}
            cursorColor="rgb(0, 150, 136)"
          />

                  <Text style={{ color: startTime ? "#828080ff" : "#828080ff", fontFamily: "Poppins-Light" }}>
                    {startTime
                      ? startTime.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
                      : "Start time"}
                  </Text>
                </TouchableOpacity>
                {!!error.startTimeErr && (
                  <Text style={styles.err}>{error.startTimeErr}</Text>
                )}
              </View>


              <View style={styles.col}>
                <Text style={styles.label}>End Time</Text>

                <TouchableOpacity
                  style={[styles.input, { flexDirection: "row", alignItems: "center" }]}
                  onPress={() => !loading && openTimePicker("end")}
                  disabled={loading}
                >
                  <Icon
                    name="clock"
                    size={20}
                    color="rgb(0, 150, 136)"
                    style={{ marginRight: 8 }}
                    disableFullscreenUI={true}
            cursorColor="rgb(0, 150, 136)"
          />

                  <Text style={{ color: endTime ? "#828080ff" : "#828080ff", fontFamily: "Poppins-Light" }}>
                    {endTime
                      ? endTime.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
                      : "End time"}
                  </Text>
                </TouchableOpacity>
                {!!error.endTimeErr && (
                  <Text style={styles.err}>{error.endTimeErr}</Text>
                )}
              </View>

            </View>)} */}


            {showPicker1 && (
              <DateTimePicker
                value={
                  timeField === "start"
                    ? startTime || new Date()
                    : endTime || new Date()
                }
                mode="time"
                display="default"
                onChange={(event, selectedDate) => {
                  setShowPicker1(false);
                  if (event?.type === "dismissed" || !selectedDate) return;

                  if (timeField === "start") {
                    setStartTime(selectedDate);
                    setError((prev) => ({ ...prev, startTimeErr: "" }));

                    // auto-fix end time if needed
                    if (endTime && selectedDate > endTime) {
                      setEndTime(selectedDate);
                      setError((prev) => ({ ...prev, endTimeErr: "" }));
                    }
                  }

                  if (timeField === "end") {
                    if (startTime && selectedDate < startTime) {
                      alert("End time cannot be earlier than start time");
                      return;
                    }
                    setEndTime(selectedDate);
                    setError((prev) => ({ ...prev, endTimeErr: "" }));
                  }
                }}
                disableFullscreenUI={true}
                cursorColor="rgb(0, 150, 136)"
              />
            )}


            {/* {form.vehicleType === "Poklaine" && ( */}

            {/* )} */}


            {/* <View style={styles.col}> */}



            <>

            </>
            <View style={styles.row}>
              <View style={styles.col}>
                <Text style={styles.label}>Transporter Name <Text style={{ color: "red" }}>*</Text></Text>
                <TextInput placeholderTextColor="#a7a7a7ff"
                  style={styles.input}
                  value={form.transporterName}
                  editable={!loading && form.provider !== "TKD"}
                  placeholder="Transporter Name"
                  onChangeText={(t) => {
                    setForm({ ...form, transporterName: t });
                    if (t) setError((prev) => ({ ...prev, transporterNameErr: "" }));
                  }}
                  disableFullscreenUI={true}
                  cursorColor="rgb(0, 150, 136)"
                />
                {!!error.transporterNameErr && (
                  <Text style={styles.err}>{error.transporterNameErr}</Text>
                )}
              </View>

              <View style={styles.col}>
                <Text style={styles.label}>Supervisor <Text style={{ color: "red" }}>*</Text></Text>
                <TextInput placeholderTextColor="#a7a7a7ff"
                  placeholder="Supervisor"
                  style={styles.input}
                  value={getUsername}
                  editable={false}
                  disableFullscreenUI={true}
                  cursorColor="rgb(0, 150, 136)"
                />
                {!error.supervisorErr == "" && <Text style={styles.err}>{error.supervisorErr}</Text>}
              </View>
            </View>




            {/* )} */}



            {/* Financials */}
            <View style={styles.row}>
              <View style={styles.col}>
                <Text style={styles.label}>Advance</Text>
                <TextInput placeholderTextColor="#a7a7a7ff"
                  style={styles.input}
                  placeholder="Advance"
                  keyboardType="numeric"
                  value={form.advance}
                  editable={!loading}
                  onChangeText={(text) => {
                    const sanitized = text.replace(/[^0-9.]/g, '');
                    const parts = sanitized.split('.');
                    const finalValue = parts.length > 2 ? `${parts[0]}.${parts.slice(1).join('')}` : sanitized;

                    const adv = Number(finalValue) || 0;
                    const total = Number(form.totalAmount) || 0;

                    setForm({ ...form, advance: finalValue });
                    setBalanceAmt(total - adv);
                  }}
                  disableFullscreenUI={true}
                  cursorColor="rgb(0, 150, 136)"
                />
              </View>

              <View style={styles.col}>
                <Text style={styles.label}>Total Amount <Text style={{ color: "red" }}>*</Text></Text>
                <TextInput placeholderTextColor="#a7a7a7ff"
                  style={styles.input}
                  keyboardType="numeric"
                  placeholder="Total Amount"
                  value={form.totalAmount}
                  editable={!loading}
                  onChangeText={(text) => {
                    const sanitized = text.replace(/[^0-9.]/g, '');
                    const parts = sanitized.split('.');
                    const finalValue = parts.length > 2 ? `${parts[0]}.${parts.slice(1).join('')}` : sanitized;

                    const total = Number(finalValue) || 0;
                    const adv = Number(form.advance) || 0;

                    setForm({ ...form, totalAmount: finalValue });
                    setBalanceAmt(total - adv);
                    setError((prev) => ({ ...prev, totalAmountErr: "" }));
                  }}
                  disableFullscreenUI={true}
                  cursorColor="rgb(0, 150, 136)"
                />
                {!!error.totalAmountErr && <Text style={styles.err}>{error.totalAmountErr}</Text>}
              </View>
            </View>

            <Text style={styles.label}>Balance</Text>
            <TextInput placeholderTextColor="#a7a7a7ff"
              style={styles.input}
              value={String(Math.abs(balanceamt))}
              editable={false}
              keyboardType="numeric"
              placeholder="Balance Amount"
              disableFullscreenUI={true}
              cursorColor="rgb(0, 150, 136)"
            />



            {/* Receipt Type Row */}
            <View style={styles.row}>
              <View style={styles.col}>
                <Text style={styles.label}>Receipt <Text style={{ color: "red" }}>*</Text></Text>
                <Dropdown
                  style={styles.dropdown}
                  data={receiptTypeList}
                  labelField="label"
                  valueField="value"
                  placeholder="Select"
                  value={form.receiptType}
                  disable={loading}
                  placeholderStyle={styles.placeholderStyle}
                  selectedTextStyle={styles.dropdownText}
                  itemTextStyle={styles.dropdownItemText}
                  onChange={(item) => {
                    setForm({ ...form, receiptType: item.value, dcNum: "", invoiceNumber: "" });
                    setError((prev) => ({ ...prev, dcNumErr: "", invoiceNumberErr: "", receiptTypeErr: "" }));
                  }}
                  disableFullscreenUI={true}
                  cursorColor="rgb(0, 150, 136)"
                />
                {!!error.receiptTypeErr && <Text style={styles.err}>{error.receiptTypeErr}</Text>}
              </View>

              <View style={styles.col}>
                {form.receiptType === "DC Number" && (
                  <>
                    <Text style={styles.label}>DC Number <Text style={{ color: "red" }}>*</Text></Text>
                    <TextInput placeholderTextColor="#a7a7a7ff"
                      style={styles.input}
                      value={form.dcNum}
                      editable={!loading}
                      placeholder="Enter DC Number"
                      onChangeText={(t) => {
                        setForm({ ...form, dcNum: t });
                        if (t) setError((prev) => ({ ...prev, dcNumErr: "" }));
                      }}
                      disableFullscreenUI={true}
                      cursorColor="rgb(0, 150, 136)"
                    />
                    {!!error.dcNumErr && <Text style={styles.err}>{error.dcNumErr}</Text>}
                  </>
                )}

                {form.receiptType === "Invoice Number" && (
                  <>
                    <Text style={styles.label}>Invoice Number <Text style={{ color: "red" }}>*</Text></Text>
                    <TextInput placeholderTextColor="#a7a7a7ff"
                      style={styles.input}
                      value={form.invoiceNumber}
                      editable={!loading}
                      placeholder="Enter Invoice Number"
                      keyboardType="numeric"
                      onChangeText={(t) => {
                        const sanitized = t.replace(/[^0-9.]/g, '');
                        const parts = sanitized.split('.');
                        const finalValue = parts.length > 2 ? `${parts[0]}.${parts.slice(1).join('')}` : sanitized;
                        setForm({ ...form, invoiceNumber: finalValue });
                        if (finalValue) setError((prev) => ({ ...prev, invoiceNumberErr: "" }));
                      }}
                      disableFullscreenUI={true}
                      cursorColor="rgb(0, 150, 136)"
                    />
                    {!!error.invoiceNumberErr && <Text style={styles.err}>{error.invoiceNumberErr}</Text>}
                  </>
                )}
              </View>
            </View>

            {/* Submit Button */}
            {/* <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit}>
            {loading ? <Text style={styles.submitText}>Submit<ActivityIndicator style={styles.Loader} size="small" color="#fff" /></Text> : <Text style={styles.submitText}>Submit</Text>}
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

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },

  // header: {
  //   backgroundColor: "rgb(0, 150, 136)",
  //   height: 70,
  //   paddingHorizontal: 20,
  //   flexDirection: "row",
  //   alignItems: "center",
  //   justifyContent: "space-between",
  // },
  dropdownText: {
    fontFamily: "Poppins-Light",
    fontSize: 14,
    color: "#000",
    paddingVertical: 0,
    marginVertical: 0,
    lineHeight: 16,          // 🔥 controls vertical spacing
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
    paddingVertical: 0,   // 🔥 remove extra padding
    marginVertical: 0,
    lineHeight: 16,       // 🔥 tight option spacing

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
    paddingBottom: 0,
  },
  err: {
    color: "red",
    fontSize: 12,
    marginTop: -10,
    marginBottom: 5,
    marginLeft: 5,
    fontFamily: "Poppins-Light",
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

  dateRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
  },

  dateText: {
    // marginLeft: 10,
    fontSize: 15,
    fontFamily: "Poppins-Medium",
    color: "#000",
  },
  Loader: {
    marginLeft: 10,
    marginBottom: 5,
  },
  label: {
    // marginBottom: 5,
    fontSize: 14,
    // fontWeight: "500",
    fontFamily: "Poppins-Medium",
    color: "#000",
  },

  dropdown: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    height: 40,
    paddingHorizontal: 8,
    paddingVertical: 0,
    justifyContent: "center",
    marginBottom: 12,
  },
  input: {
    color: "#000",
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    height: 40,
    paddingHorizontal: 10,
    marginBottom: 12,
    fontFamily: "Poppins-Regular",
    paddingVertical: 0,
    includeFontPadding: false,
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
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 15,
    marginBottom: 40,
  },

  submitText: {
    textAlign: "center",
    color: "#fff",
    fontSize: 16,
    // fontWeight: "600",
    fontFamily: "Poppins-Bold",
  },
});
