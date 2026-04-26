import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { spaceAPI } from '../services/api';
import { useAuth } from './AuthContext';

const ColocationSpaceContext = createContext(null);

export function ColocationSpaceProvider({ children }) {
  const { user } = useAuth();
  const [space, setSpace]       = useState(undefined); // undefined = loading, null = no space
  const [loading, setLoading]   = useState(true);

  const fetchSpace = useCallback(async () => {
    if (!user) { setSpace(null); setLoading(false); return; }
    try {
      const res = await spaceAPI.getMine();
      setSpace(res.data || null);
    } catch {
      setSpace(null);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => { fetchSpace(); }, [fetchSpace]);

  const joinByCode = async (code) => {
    const res = await spaceAPI.join(code);
    setSpace(res.data);
    return res.data;
  };

  const leaveSpace = async (spaceId) => {
    await spaceAPI.leave(spaceId);
    setSpace(null);
  };

  return (
    <ColocationSpaceContext.Provider value={{ space, loading, refresh: fetchSpace, joinByCode, leaveSpace }}>
      {children}
    </ColocationSpaceContext.Provider>
  );
}

export const useSpace = () => useContext(ColocationSpaceContext);
