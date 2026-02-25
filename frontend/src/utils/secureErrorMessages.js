// Secure Error Message Utility
// Provides generic, secure error messages that don't reveal sensitive information

export const secureErrorMessages = {
  // Authentication errors
  INVALID_CREDENTIALS: 'Invalid email or password. Please try again.',
  ACCOUNT_NOT_FOUND: 'Invalid email or password. Please try again.',
  ACCOUNT_LOCKED: 'Account temporarily locked. Please try again later.',
  ACCOUNT_SUSPENDED: 'Account access restricted. Please contact support.',
  EMAIL_NOT_VERIFIED: 'Please verify your email address before logging in.',
  PASSWORD_EXPIRED: 'Password has expired. Please reset your password.',
  TOO_MANY_ATTEMPTS: 'Too many login attempts. Please try again later.',
  
  // Network and server errors
  NETWORK_ERROR: 'Unable to connect to server. Please check your internet connection.',
  SERVER_ERROR: 'Service temporarily unavailable. Please try again later.',
  TIMEOUT_ERROR: 'Request timed out. Please try again.',
  
  // Validation errors
  INVALID_EMAIL: 'Please enter a valid email address.',
  INVALID_PASSWORD: 'Please enter a valid password.',
  EMPTY_FIELDS: 'Please fill in all required fields.',
  
  // Generic fallback
  GENERIC_ERROR: 'Invalid email or password. Please try again.',
};

// Error classification utility
export const classifyError = (error) => {
  if (!error) return 'GENERIC_ERROR';
  
  const message = error.message?.toLowerCase() || '';
  const status = error.status;
  
  // Network errors
  if (message.includes('network') || message.includes('fetch')) {
    return 'NETWORK_ERROR';
  }
  
  if (message.includes('timeout')) {
    return 'TIMEOUT_ERROR';
  }
  
  // HTTP status based classification
  if (status) {
    switch (status) {
      case 401:
        return 'INVALID_CREDENTIALS';
      case 403:
        return message.includes('locked') ? 'ACCOUNT_LOCKED' : 'ACCOUNT_SUSPENDED';
      case 429:
        return 'TOO_MANY_ATTEMPTS';
      case 500:
      case 502:
      case 503:
      case 504:
        return 'SERVER_ERROR';
    }
  }
  
  // Message based classification
  if (message.includes('invalid') || message.includes('incorrect')) {
    return 'INVALID_CREDENTIALS';
  }
  
  if (message.includes('locked')) {
    return 'ACCOUNT_LOCKED';
  }
  
  if (message.includes('suspended')) {
    return 'ACCOUNT_SUSPENDED';
  }
  
  if (message.includes('verify') || message.includes('verification')) {
    return 'EMAIL_NOT_VERIFIED';
  }
  
  if (message.includes('expired')) {
    return 'PASSWORD_EXPIRED';
  }
  
  if (message.includes('email') && (message.includes('invalid') || message.includes('required'))) {
    return 'INVALID_EMAIL';
  }
  
  if (message.includes('password') && (message.includes('invalid') || message.includes('required'))) {
    return 'INVALID_PASSWORD';
  }
  
  return 'GENERIC_ERROR';
};

// Get secure error message
export const getSecureErrorMessage = (error) => {
  const errorType = classifyError(error);
  return secureErrorMessages[errorType] || secureErrorMessages.GENERIC_ERROR;
};

// Log detailed error for debugging (server-side only)
export const logSecureError = (error, context = 'login') => {
  // Only log detailed errors in development or server-side
  if (typeof window === 'undefined' || import.meta.env.DEV) {
    console.error(`[${context}] Detailed error:`, {
      message: error.message,
      status: error.status,
      stack: error.stack,
      timestamp: new Date().toISOString()
    });
  } else {
    // In production, only log minimal info
    console.error(`[${context}] Error occurred:`, errorType);
  }
};

// React hook for secure error handling
export const useSecureErrorHandler = () => {
  const handleError = (error, context = 'login') => {
    logSecureError(error, context);
    return getSecureErrorMessage(error);
  };
  
  return { handleError, getSecureErrorMessage, classifyError };
};

export default {
  secureErrorMessages,
  classifyError,
  getSecureErrorMessage,
  logSecureError,
  useSecureErrorHandler
};
