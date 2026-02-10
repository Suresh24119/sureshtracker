import React, { createContext, useContext, useState, ReactNode } from 'react';
import { CustomAlert, AlertAction } from '../components/UI/CustomAlert';

interface AlertState {
    visible: boolean;
    title: string;
    message: string;
    type: 'success' | 'error' | 'warning' | 'info';
    actions: AlertAction[];
}

interface AlertContextData {
    showAlert: (title: string, message: string, type?: 'success' | 'error' | 'warning' | 'info', actions?: AlertAction[]) => void;
    hideAlert: () => void;
}

const AlertContext = createContext<AlertContextData>({} as AlertContextData);

export const AlertProvider = ({ children }: { children: ReactNode }) => {
    const [alert, setAlert] = useState<AlertState>({
        visible: false,
        title: '',
        message: '',
        type: 'info',
        actions: []
    });

    const showAlert = (title: string, message: string, type: 'success' | 'error' | 'warning' | 'info' = 'info', actions: AlertAction[] = []) => {
        setAlert({
            visible: true,
            title,
            message,
            type,
            actions
        });
    };

    const hideAlert = () => {
        setAlert(prev => ({ ...prev, visible: false }));
    };

    return (
        <AlertContext.Provider value={{ showAlert, hideAlert }}>
            {children}
            <CustomAlert
                visible={alert.visible}
                title={alert.title}
                message={alert.message}
                type={alert.type}
                actions={alert.actions}
                onClose={hideAlert}
            />
        </AlertContext.Provider>
    );
};

export const useAlert = () => useContext(AlertContext);
