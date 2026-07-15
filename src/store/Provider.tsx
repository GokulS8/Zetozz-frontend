'use client';

import { Provider } from 'react-redux';
import { store } from '../store/store';
import { GeneralProvider } from '../context/generalContext';
import { ToastContainer } from 'react-toastify';

export default function Providers({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <GeneralProvider>
      <Provider store={store}>
        {children}
        <ToastContainer position="top-right" />
      </Provider>
    </GeneralProvider>
  );
}