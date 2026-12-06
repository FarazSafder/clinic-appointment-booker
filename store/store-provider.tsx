'use client'
import React, { ReactNode } from 'react'
import { persistor, store } from "./store"
import { Provider } from 'react-redux'
import { PersistGate } from "redux-persist/integration/react"


export default function StoreProvider({ children }: { children: ReactNode }) {
    return (
        <Provider store={store}>
            {children}
        </Provider>
    )
}
