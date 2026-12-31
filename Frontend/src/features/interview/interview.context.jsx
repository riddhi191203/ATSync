// The context object and its provider live together on purpose (tiny file).
/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState } from "react";
import { AuthContext } from "../auth/auth.context";


export const InterviewContext = createContext()

export const InterviewProvider = ({ children }) => {
    const [loading, setLoading] = useState(false)
    const [report, setReport] = useState(null)
    const [reports, setReports] = useState([])
    const [loadError, setLoadError] = useState("")
    const [listError, setListError] = useState("")

    // Adjusted during render, so another account never sees even one frame of old data.
    const userId = useContext(AuthContext)?.user?.id
    const [owner, setOwner] = useState(userId)
    if (owner !== userId) {
        setOwner(userId)
        setReport(null)
        setReports([])
        setLoadError("")
        setListError("")
    }

    return (
        <InterviewContext.Provider value={{ loading, setLoading, report, setReport, reports, setReports, loadError, setLoadError, listError, setListError }}>
            {children}
        </InterviewContext.Provider>
    )
}