'use client';

import React, { createContext, useContext, useState,useEffect } from 'react';
import { AUTH_TOKEN_KEY } from '../lib/apiClient';

export type GeneralContextType = {
    logedin: boolean;
    setLogedin: (logedin: boolean) => void;
};

export const GeneralContext = createContext<GeneralContextType>({
    logedin: false,
    setLogedin: () => {},
});

export const GeneralProvider = ({
    children,
}: {
    children: React.ReactNode;
}) => {
    const [logedin, setLogedin] = useState(false);

    useEffect(() => {
        const updateLoginState = () => {
            const token = localStorage.getItem(AUTH_TOKEN_KEY);
            setLogedin(!!token);
        };

        updateLoginState();

        window.addEventListener("storage", updateLoginState);
        window.addEventListener("zetozz-auth-change", updateLoginState);

        return () => {
            window.removeEventListener("storage", updateLoginState);
            window.removeEventListener("zetozz-auth-change", updateLoginState);
        };
    }, []);

    return (
        <GeneralContext.Provider value={{ logedin, setLogedin }}>
            {children}
        </GeneralContext.Provider>
    );
};

export const useGeneralContext = () => {
    return useContext(GeneralContext);

};
