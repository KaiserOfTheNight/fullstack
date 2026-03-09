import { createContext, useEffect, useState } from "react";
import { axiosInstance } from "../lib/axios";
import LoaderKora from "../components/loader";



export const AuthContext = createContext(null);

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  
  const [loading, setLoading] = useState(true); 

  const checkAuth = async () => {
    try {
      const response = await axiosInstance.get("/auth/check", {
        withCredentials: true,
      });
      setUser(response.data);
      console.log("User data:", response.data);
    } catch {
      setUser(null);
    } finally {
      setLoading(false); 
    }
  };

  useEffect(() => {
    checkAuth();
  }, []);

  if (loading) return (<LoaderKora/>
  ); 

  return (
    <AuthContext.Provider value={{ user, setUser }}>
      {children}
    </AuthContext.Provider>
  );
}
