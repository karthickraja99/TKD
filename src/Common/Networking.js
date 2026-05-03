export const fetchMaterialData = async () => {
  try {
    const response = await fetch(
      // "https://springboot-demo-31.onrender.com/api/material",
      "https://tkdgroup.in/api/material",
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          // Authorization: `Bearer ${token}`  // later if needed
        },
      }
    );

    const data = await response.json();
    return data
    // Example response mapping
    // setPlantOptions(data.plants);
    // setSiteOptions(data.sites);

  } catch (error) {
    console.error("Initial API Error:", error);
  }
};

export const fetchGradeData = async (materialType) => {
  try {
    const response = await fetch(
      // `https://springboot-demo-31.onrender.com/api/material/grade?materialType=${materialType}`,
      `https://tkdgroup.in/api/material/grade?materialType=${materialType}`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    const data = await response.json();
    return data;

  } catch (error) {
    console.error("Grade API Error:", error);
  }
};

export const fetchQytData = async (materialType) => {
  try {
    const response = await fetch(
      // `https://springboot-demo-31.onrender.com/api/material/gradeUnit?materialType=${materialType}`,
      `https://tkdgroup.in/api/material/gradeUnit?materialType=${materialType}`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    const data = await response.json();
    return data;

  } catch (error) {
    console.error("Grade API Error:", error);
  }
};



export const createStockInPlant = async (payload) => {
  try {
    const response = await fetch(
      // "https://springboot-demo-31.onrender.com/api/stockIn/create/plant",
      "https://tkdgroup.in/api/stockIn/create/plant",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      }
    );
    let data;
    const contentType = response.headers.get("content-type");
    if (contentType && contentType.includes("application/json")) {
      data = await response.json();
    } else {
      const text = await response.text();
      data = { message: text || `Server Error ${response.status}` };
    }

    if (!response.ok) {
      throw new Error(data.message || "Stock creation failed");
    }
    else {
      // alert(data.message)
    }

    return data;
  } catch (error) {
    console.error("StockIn Plant API Error:", error);
    throw error;
  }
};

export const createStockInSite = async (payload) => {
  try {
    const response = await fetch(
      // "https://springboot-demo-31.onrender.com/api/stockIn/create/site",
      "https://tkdgroup.in/api/stockIn/create/site",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      }
    );

    let data;
    const contentType = response.headers.get("content-type");
    if (contentType && contentType.includes("application/json")) {
      data = await response.json();
    } else {
      const text = await response.text();
      data = { message: text || `Server Error ${response.status}` };
    }

    if (!response.ok) {
      throw new Error(data.message || "Stock creation failed");
    }
    else {
      // alert(data.message);
    }

    return data;
  } catch (error) {
    console.error("StockIn Plant API Error:", error);
    throw error;
  }
};

export const createStockOut = async (payload) => {
  try {
    const response = await fetch(
      // "https://springboot-demo-31.onrender.com/api/stockIn/create/stockout",
      "https://tkdgroup.in/api/stockIn/create/stockout",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      }
    );

    let data;
    const contentType = response.headers.get("content-type");
    if (contentType && contentType.includes("application/json")) {
      data = await response.json();
    } else {
      const text = await response.text();
      data = { message: text || `Server Error ${response.status}` };
    }

    if (!response.ok) {
      throw new Error(data.message || "StockOut creation failed");
    }

    return data;
  } catch (error) {
    console.error("StockOut API Error:", error);
    throw error;
  }
};

export const submitTransport = async (payload) => {
  try {
    const response = await fetch(
      // "https://springboot-demo-31.onrender.com/api/transports",
      "https://tkdgroup.in/api/transports",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload), // ✅ send params in body
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Request failed");
    }

    return data;
  } catch (error) {
    console.error("API Error:", error);
    throw error;
  }
};

export const attendanceHandlerwthImage = async (payloads, getId) => {
  try {
    const response = await fetch(
      // `https://springboot-demo-31.onrender.com/attendance/${getId}/photo`,
      `https://tkdgroup.in/attendance/${getId}/photo`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payloads),
      }
    );
    const result = await response.json();

    if (response.ok) {
      // const a = attendanceHandlerwthImage(payloads)
      // alert("Success", "Attendance submitted successfully");
    } else {
      // alert("Something went wrong", result.message || "Something went wrong");
    }
  }
  catch (error) {
    console.error(error);
    // alert("Error", "Unable to submit");
  }
}

// export const attendanceHandler = async (payload, getId) => {
//   console.log("attendanceHandler")
//   try {
//     console.log("try")
//     const response = await fetch(
//       "https://springboot-demo-31.onrender.com/api/attendance",
//       // "https://tkdgroup.in/api/attendance",
//       {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify(payload),
//       }
//     );

//     const result = await response.json();
//     console.log("result", result)
//     console.log("response", response)

//     if (response.ok) {
//       console.log("API Response Attendance:", result);
//       return result;
//     } else {
//       throw new Error(result.message || "Something went wrong");
//     }
//   } catch (error) {
//     console.error(error);
//     // alert("Error", "Unable to submit attendance");
//   }
// }



export const attendanceHandler = async (payload) => {
  try {
    const response = await fetch(
      // "https://springboot-demo-31.onrender.com/api/attendance",
      "https://tkdgroup.in/api/attendance",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      }
    );

    const text = await response.text();
    let result;
    try {
      result = text ? JSON.parse(text) : {};
    } catch (e) {
      result = text;
    }

    if (response.ok) {
      return result;
    } else {
      const errorMsg = typeof result === "string"
        ? (result.includes("<html") ? `Server Error (${response.status}): Received HTML response (likely payload too large or server route error)` : `Server Error (${response.status}): ${result.substring(0, 100)}`)
        : (result?.message || result?.error || `Request failed with status ${response.status}`);

      throw new Error(errorMsg);
    }
  } catch (error) {
    console.error("Attendance API Error:", error);
    // Rethrow exactly what we constructed or caught
    throw error;
  }
};

export const createSubmitRole = async (payload) => {
  try {
    const response = await fetch(
      // "https://springboot-demo-31.onrender.com/api/role",
      "https://tkdgroup.in/api/role",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      }
    );

    const text = await response.text();
    let result;
    try {
      result = text ? JSON.parse(text) : {};
    } catch (e) {
      result = text;
    }

    if (!response.ok) {
      throw new Error(
        typeof result === "string" ? result : result.message
      );
    }

    return result;
  } catch (error) {
    console.error("API Error:", error);
    throw error;
  }
};

export const createUserSubmit = async (payload) => {
  try {
    const response = await fetch(
      // "https://springboot-demo-31.onrender.com/api/employee",
      "https://tkdgroup.in/api/employee",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      }
    );

    const result = await response.json();

    if (response.ok) {
      // alert("User created successfully");
    } else {
      // alert(result.message || "Something went wrong");
    }
  } catch (error) {
    console.error(error);
    // alert("Error", "Unable to submit attendance");
  }
}

export const PayAdvanceHandler = async (payload) => {
  try {
    const response = await fetch(
      // "https://springboot-demo-31.onrender.com/api/supervisor/advanceDetails",
      "https://tkdgroup.in/api/supervisor/advanceDetails",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      }
    );

    const result = await response.json();

    if (response.ok) {
      // alert("Submitted successfully");
    } else {
      // alert(result.message || "Something went wrong");
    }
  } catch (error) {
    console.error(error);
    // alert("Error", "Unable to submit attendance");
  }
}

export const fetchPlants = async () => {
  try {
    const response = await fetch(
      // "https://springboot-demo-31.onrender.com/api/maintence/Plant",
      "https://tkdgroup.in/api/maintence/Plant",
      {
        method: "GET",
        headers: { "Content-Type": "application/json" },
      }
    );
    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Fetch Plants Error:", error);
    throw error;
  }
};

export const fetchSites = async () => {
  try {
    const response = await fetch(
      // "https://springboot-demo-31.onrender.com/api/maintence/Site",
      "https://tkdgroup.in/api/maintence/Site",
      {
        method: "GET",
        headers: { "Content-Type": "application/json" },
      }
    );
    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Fetch Sites Error:", error);
    throw error;
  }
};

export const fetchVendors = async () => {
  try {
    const response = await fetch(
      // "https://springboot-demo-31.onrender.com/api/maintence/Vendor",
      "https://tkdgroup.in/api/maintence/Vendor",
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      }
    );
    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Fetch Vendors Error:", error);
    throw error;
  }
};

export const fetchEmployees = async (token) => {
  try {
    const response = await fetch(
      // "https://springboot-demo-31.onrender.com/api/employee",
      "https://tkdgroup.in/api/employee",
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Fetch Employees Error:", error);
    throw error;
  }
};


