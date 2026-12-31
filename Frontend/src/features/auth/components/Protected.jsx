import { useAuth } from "../hooks/useAuth";
import { Navigate } from "react-router";
import React from 'react'
import { ErrorState, Loading } from "../../../ui/Status"
import { getAuthToken } from "../../../lib/api.client"

const Protected = ({children}) => {
    const { loading,user,sessionError } = useAuth()


    if(loading){
        return <Loading fullScreen title="Checking your session" text="We are making sure your workspace is ready." />
    }

    if(!user && sessionError && getAuthToken()){
        return (
            <ErrorState
                fullScreen
                title="Cannot reach the server"
                text="You are still signed in. Check your connection and try again."
                onRetry={() => window.location.reload()}
            />
        )
    }

    if(!user){
        return <Navigate to={'/login'} />
    }
    
    return children
}

export default Protected
