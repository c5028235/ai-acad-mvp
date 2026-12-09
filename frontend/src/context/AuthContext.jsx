import {
  createContext,
  useContext,
  useState,
  useRef,
} from "react";

import {
  apiRequest,
  authService,
} from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [tokens, setTokens] = useState(null);
  const tokensRef = useRef(null);
  const refreshPromise = useRef(null);

  function saveTokens(data) {
    tokensRef.current = data;
    setTokens(data);
  }

  async function login(username, password) {
    const data = await authService.login({
      username,
      password,
    });

    saveTokens(data);
    return data;
  }

  async function register(username, email, password) {
    await authService.register({
      username,
      email,
      password,
    });

    return login(username, password);
  }

  function logout() {
    saveTokens(null);
  }

  async function refreshAccessToken() {
    if (!tokensRef.current?.refresh) {
      return null;
    }

    if (!refreshPromise.current) {
      const currentTokens = tokensRef.current;

      refreshPromise.current = (async () => {
        try {
          const data = await authService.refresh(
            currentTokens.refresh
          );

          if (tokensRef.current !== currentTokens) {
            return null;
          }

          saveTokens({
            ...currentTokens,
            ...data,
          });

          return data.access;
        } catch {
          if (tokensRef.current === currentTokens) {
            logout();
          }
          return null;
        } finally {
          refreshPromise.current = null;
        }
      })();
    }

    return refreshPromise.current;
  }

  async function api(path, options = {}) {
    const { auth = true, ...requestOptions } = options;
    const accessToken = tokensRef.current?.access;

    try {
      return await apiRequest(path, {
        ...requestOptions,
        token: auth ? accessToken : undefined,
      });
    } catch (error) {
      if (error.status !== 401 || !auth) {
        throw error;
      }

      const newAccess =
        tokensRef.current?.access &&
        tokensRef.current.access !== accessToken
          ? tokensRef.current.access
          : await refreshAccessToken();

      if (!newAccess) {
        throw new Error(
          "Your session has expired. Please sign in again."
        );
      }

      return apiRequest(path, {
        ...requestOptions,
        token: newAccess,
      });
    }
  }

  return (
    <AuthContext.Provider
      value={{
        tokens,
        isAuthenticated: Boolean(tokens?.access),
        login,
        register,
        logout,
        api,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider"
    );
  }

  return context;
}
