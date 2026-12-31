// The context object and its provider live together on purpose (tiny file).
/* eslint-disable react-refresh/only-export-components */
import { createContext,useState } from "react";


export const AuthContext = createContext()


export const AuthProvider = ({ children }) => { 

    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(true)
    const [sessionError, setSessionError] = useState(false)

    


    return (
        <AuthContext.Provider value={{user,setUser,loading,setLoading,sessionError,setSessionError}} >
            {children}
        </AuthContext.Provider>
    )

    
}