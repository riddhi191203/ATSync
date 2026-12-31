// The context object and its provider live together on purpose (tiny file).
/* eslint-disable react-refresh/only-export-components */
import { createContext, useEffect, useState } from "react";
import { getMe } from "./services/auth.api";
import { clearAuthToken, getAuthToken } from "../../lib/api.client";


export const AuthContext = createContext()


export const AuthProvider = ({ children }) => { 

    const [user, setUser] = useState(null)
    // With no saved token there is no session to restore.
    const [loading, setLoading] = useState(() => Boolean(getAuthToken()))
    const [sessionError, setSessionError] = useState(false)

    // The session is restored here, once, however many components read it.
    useEffect(() => {
        if (!getAuthToken()) return

        getMe()
            .then((data) => setUser(data.user))
            .catch((err) => {
                // Only a rejected token ends the session. A network or server
                // problem must not sign the user out.
                if (err.response?.status === 401) clearAuthToken()
                else setSessionError(true)
            })
            .finally(() => setLoading(false))
    }, [])

    


    return (
        <AuthContext.Provider value={{user,setUser,loading,setLoading,sessionError,setSessionError}} >
            {children}
        </AuthContext.Provider>
    )

    
}