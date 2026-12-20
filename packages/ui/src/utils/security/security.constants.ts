import { createContext } from 'react-router';

export const CSP_NONCE_HEADER_NAME = 'x-csp-nonce';

export const cspNonceContext = createContext('');
