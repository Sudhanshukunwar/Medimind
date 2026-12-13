import React, { createContext, useState, useEffect } from "react";
export const UserContext = createContext(null);
export async function api(path, body) {
  const multipart = body instanceof FormData;
  const res = await fetch(import.meta.env.VITE_API_URL + path, {
    credentials: "include",
    ...(body !== undefined
      ? {
          method: "POST",
          headers: multipart ? {} : { "Content-Type": "application/json" },
          body: multipart ? body : JSON.stringify(body),
        }
      : {}),
  });
  if (!res.ok)
    throw Object.assign(new Error("Request failed"), { status: res.status });
  return res.json();
}
export function UserContextProvider({ children }) {
  const [userInfo, setUserInfo] = useState(null),
    [loading, setLoading] = useState(true),
    [entries, setEntries] = useState([]);
  useEffect(() => {
    let live = true;
    api("/api/v1/users/profile")
      .then((r) => {
        if (live && r.data) setUserInfo(r);
      })
      .catch(() => {})
      .finally(() => {
        if (live) setLoading(false);
      });
    return () => {
      live = false;
    };
  }, []);
  async function logout() {
    try {
      await api("/api/v1/users/logout", {});
    } catch (err) {
      if (err.status !== 401) {
        alert("Could not log out. Please try again.");
        return;
      }
    }
    setEntries([]);
    setUserInfo(null);
    window.location.replace("/");
  }
  return (
    <UserContext.Provider
      value={{ userInfo, loading, logout, entries, setEntries }}
    >
      {children}
    </UserContext.Provider>
  );
}
