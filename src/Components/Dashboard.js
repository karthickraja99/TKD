import React, { useContext, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  BackHandler,
  Alert,
  useWindowDimensions
} from "react-native";
import Icon from "react-native-vector-icons/Feather";
import FAIcon from "react-native-vector-icons/FontAwesome";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect } from "@react-navigation/native";
import { useContextValue } from "../Common/Context";


export default function Dashboard({ navigation }) {
  const { width } = useWindowDimensions();
  const isTablet = width > 768;
  const { getUsername, setGetUsername, setGetPassword, getPassword, getId, setGetId, getRole, setGetRole } = useContextValue()

  useFocusEffect(
    useCallback(() => {
      const onBackPress = () => {
        Alert.alert("Hold on!", "Are you sure you want to exit the app?", [
          {
            text: "Cancel",
            onPress: () => null,
            style: "cancel"
          },
          { text: "YES", onPress: () => BackHandler.exitApp() }
        ]);
        return true;
      };

      BackHandler.addEventListener("hardwareBackPress", onBackPress);

      return () =>
        BackHandler.removeEventListener("hardwareBackPress", onBackPress);
    }, [])
  );

  const menuItems = [
    { title: "Attendance", icon: require("../Common/assets/Attendance.png"), screen: "Attendance" },
    { title: "Transport", icon: require("../Common/assets/Transport.png"), screen: "Transport" },
    { title: "Stock In", icon: require("../Common/assets/StockIn.png"), screen: "StockIn" },
    { title: "Stock Out", icon: require("../Common/assets/Stockout.png"), screen: "StockOut" },
  ].filter(item => {
    if (getRole === "User" || getRole === "Employee" || getRole === "Staff") {
      return item.title === "Attendance";
    }
    return true;
  });

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }}>

      {/* 🔥 APP HEADER */}
      <View style={styles.appHeader}>
        <Text style={styles.appHeaderTitle}>Home</Text>

        <View style={styles.appHeaderIcons}>


          <TouchableOpacity
            style={styles.profileAvatar}
            onPress={() => navigation.navigate('ProfileScreen')}
          >
            <Text style={styles.profileAvatarText}>
              {getUsername ? getUsername.charAt(0).toUpperCase() : 'U'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
      <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>

        {/* Header */}
        <View style={styles.header}>
          {/* <Text style={styles.headerText}>Home</Text>

        <View style={styles.headerIcons}>
          <Icon name="bell" size={22} color="#fff" style={styles.headerIcon} />
          <Icon name="settings" size={22} color="#fff" />
        </View> */}

          <View style={[styles.profileRow, isTablet && styles.tabletProfileRow]}>
            <Icon name="user" size={40} color="rgb(0, 150, 136)" style={{ marginLeft: 12 }} />
            <View style={{ marginLeft: 15 }}>
              <Text style={styles.profileName}>{getUsername}</Text>
              <Text style={styles.profileRole}>{getRole}</Text>
            </View>
          </View>
        </View>

        {/* Cards */}
        <View style={[styles.cardContainer, menuItems.length === 1 && { justifyContent: "center" }, isTablet && styles.tabletCardContainer]}>
          {menuItems.map((item, index) => (
            <TouchableOpacity
              key={index}
              style={[styles.card, isTablet && styles.tabletCardItem]}
              onPress={() => navigation.navigate(item.screen)}
            >
              <View style={styles.iconWrapper}>
                <Image source={item.icon} style={styles.menuIcon} />
              </View>
              <Text style={styles.cardLabel}>{item.title}</Text>
            </TouchableOpacity>
          ))}
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#ffffff",
  },
  scrollContent: {
    paddingBottom: 40,
  },

  header: {
    backgroundColor: "rgb(0, 150, 136)",
    // paddingTop: 50,
    paddingBottom: 40,
    paddingHorizontal: 25,
    // borderBottomLeftRadius: 40,
    // borderBottomRightRadius: 40,
  },

  headerText: {
    // color: "#fff",
    fontSize: 18,
    textAlign: "center",
    marginBottom: 10,
    // fontWeight: "600",
    fontFamily: "Poppins-Bold",
    color: "#000",
  },
  appHeader: {
    height: 70,
    backgroundColor: "rgb(0, 150, 136)",
    justifyContent: "center",
    alignItems: "center",

    // shadow
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },

  appHeaderTitle: {
    fontSize: 20,
    fontFamily: "Poppins-Bold",
    color: "#ffffffff",
    // marginTop: 20,
  },

  appHeaderIcons: {
    position: "absolute",
    right: 20,
    flexDirection: "row",
    marginTop: 20,
  },

  headerIcon: {
    marginRight: 18,
  },

  profileAvatar: {
    width: 30,
    height: 30,
    borderRadius: 16,
    backgroundColor: "rgba(255, 163, 5, 1)",
    borderColor: "#fff",
    borderWidth: 1.5,
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 15, // extra margin past the settings icon
    top: -5, // vertical optical adjustment
  },

  profileAvatarText: {
    color: "#fff",
    fontSize: 16,
    fontFamily: "Poppins-Bold", // Use standard styling matching existing
  },

  headerIcons: {
    position: "absolute",
    right: 20,
    top: 55,
    flexDirection: "row",
  },

  headerIcon: {
    marginRight: 15,
  },

  profileRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 20,
    backgroundColor: "#fff",
    borderRadius: 5,
    height: 100,
    backgroundColor: "#fff", // ✅ REQUIRED for shadow

    // ✅ iOS shadow
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,

    // ✅ Android shadow
    elevation: 6,
  },

  profileName: {
    color: "#000",
    fontSize: 16,
    // fontWeight: "700",
    fontFamily: "Poppins-Medium",
  },

  profileRole: {
    color: "#000",
    fontSize: 14,
    fontFamily: "Poppins-Light",
  },

  // cardContainer: {
  //   flexDirection: "row",
  //   flexWrap: "wrap",
  //   justifyContent: "space-between",
  //   paddingHorizontal: 20,
  //   marginTop: 20,
  //   marginLeft:15,
  //   marginRight:15,
  //   paddingTop:20,
  //   borderRadius:20,
  //   borderWidth:0.3,
  //   borderRadius:20,
  // },
  cardContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",

    // padding: 20,          // cleaner than mixed paddings
    margin: 25,
    marginTop: -20,
    // borderWidth: 0.3,
    // borderColor: "rgb(0, 150, 136)",
    // backgroundColor:"#fff",
    borderRadius: 10,
    padding: 10,
    //   shadowColor: "#000",
    // shadowOffset: { width: 0, height: 4 },
    // shadowOpacity: 0.2,
    // shadowRadius: 6,

    // // ✅ Android shadow
    // elevation: 6,
  },

  // card: {
  //   backgroundColor: "#fff",
  //   width: "40%",
  //   height: 100,
  //   borderRadius: 15,
  //   marginBottom: 20,
  //   alignItems: "center",
  //   justifyContent: "center",
  //   // borderWidth: 0.5,
  //   // borderColor: "rgb(0, 150, 136)",
  //   // elevation: 5,
  //   // shadowColor: "#000",
  //   // shadowOpacity: 0.1,
  //   // shadowRadius: 5,
  // },

  card: {
    backgroundColor: "#fff",
    width: "46%",
    height: 150,
    borderRadius: 15,
    marginBottom: 20,
    alignItems: "center",
    justifyContent: "center",
    // borderColor: "rgb(0, 150, 136)",
    // borderWidth: 0.5,
    // iOS shadow
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 5,

    // Android shadow
    elevation: 6,
  },


  iconWrapper: {
    width: 70,
    height: 50,
    // backgroundColor: "#fff",
    // borderRadius: 50,
    alignItems: "center",
    justifyContent: "center",
    // elevation: 6,
    marginBottom: 10,
    color: "rgb(0, 150, 136)"
  },

  menuIcon: {
    width: 40,
    height: 40,
    resizeMode: "contain",
    tintColor: "rgb(0, 150, 136)",
  },

  cardLabel: {
    fontSize: 14,
    color: "#000",
    // fontWeight: "400",
    fontFamily: "Poppins-Medium",
    paddingBottom: 10,
  },
  tabletProfileRow: {
    maxWidth: 800,
    alignSelf: "center",
    width: "100%",
  },
  tabletCardContainer: {
    maxWidth: 800,
    alignSelf: "center",
    width: "100%",
  },
  tabletCardItem: {
    width: "22%", // Show more cards in a row on tablet
  },
});
