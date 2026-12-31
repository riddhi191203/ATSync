// The context object and its provider live together on purpose (tiny file).
/* eslint-disable react-refresh/only-export-components */
import { createContext,useState } from "react";


export const InterviewContext = createContext()

export const InterviewProvider = ({ children }) => {
    const [loading, setLoading] = useState(false)
    const [report, setReport] = useState(null)
    const [reports, setReports] = useState([])
    const [loadError, setLoadError] = useState("")
    const [listError, setListError] = useState("")

    return (
        <InterviewContext.Provider value={{ loading, setLoading, report, setReport, reports, setReports, loadError, setLoadError, listError, setListError }}>
            {children}
        </InterviewContext.Provider>
    )
}