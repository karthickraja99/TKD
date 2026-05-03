import React, { createContext, useContext, useState } from "react";

const GetContext = createContext();

export const GetContextProvider = ({ children }) => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [getUsername, setGetUsername] = useState("");
  const [getPassword, setGetPassword] = useState("");
  const [getId, setGetId] = useState("");
  const [getRole, setGetRole] = useState("")
  const [getEmail, setGetEmail] = useState("")
  const [accessToken, setAccessToken] = useState("")
  const [getPhone, setGetPhone] = useState("")
  const [attendanceActive, setAttendanceActive] = useState(false);
  const [sessionStartTime, setSessionStartTime] = useState(null);
  const [sessionTimeIn, setSessionTimeIn] = useState("");

  return (
    <GetContext.Provider value={{
      getUsername, setGetUsername,
      getPassword, setGetPassword,
      getId, setGetId,
      getRole, setGetRole,
      getEmail, setGetEmail,
      accessToken, setAccessToken,
      getPhone, setGetPhone,
      attendanceActive, setAttendanceActive,
      sessionStartTime, setSessionStartTime,
      sessionTimeIn, setSessionTimeIn
    }}>
      {children}
    </GetContext.Provider>
  );
};

export const useContextValue = () => useContext(GetContext);
