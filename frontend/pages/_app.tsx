// frontend/pages/_app.tsx
import type { AppProps } from 'next/app';
import Header from '../components/Header';
import '../styles/globals.css';
import { Toaster } from 'react-hot-toast'; // New import for Toaster

function MyApp({ Component, pageProps }: AppProps) {
  return (
    <>
      <Header />
      <Component {...pageProps} />
      <Toaster /> {/* Add this line */}
    </>
  );
}

export default MyApp;