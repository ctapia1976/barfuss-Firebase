import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithPopup,
  User as FirebaseUser
} from 'firebase/auth';
import { auth, googleProvider } from '../firebase/config';
import { userService } from '../services/firebaseService';
import { User, AuthContextType } from '../types';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe ser usado dentro de AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [authListenerSet, setAuthListenerSet] = useState(false);

  const createOrGetUserDocument = async (firebaseUser: FirebaseUser) => {
    try {
      const userResponse = await userService.getUserById(firebaseUser.uid);
      let userData = userResponse.data;

      if (!userData) {
        const newUserData = {
          email: firebaseUser.email,
          escliente: true,
          esveterinario: false,
          esadministrador: false,
          esasesor: false,
          displayName: firebaseUser.displayName || '',
          photoURL: firebaseUser.photoURL || ''
        };
        
        await userService.createUser(firebaseUser.uid, newUserData);
        userData = { uid: firebaseUser.uid, ...newUserData };
      }

      return userData;
    } catch (error) {
      console.error('Error creating/getting user document:', error);
      // Fallback: retornar datos básicos del usuario
      return {
        uid: firebaseUser.uid,
        id: firebaseUser.uid,
        email: firebaseUser.email || '',
        escliente: true,
        esveterinario: false,
        esadministrador: false,
        esasesor: false,
        createdAt: new Date(),
        updatedAt: new Date()
      };
    }
  };

  const login = async (email: string, password: string) => {
    const result = await signInWithEmailAndPassword(auth, email, password);
    const userData = await createOrGetUserDocument(result.user);
    
    // Verificar si es asesor con primer login
    if (userData && userData.esasesor && userData.primerLogin) {
      // No establecer el usuario aún, redirigir a cambio de contraseña
      throw new Error('PRIMER_LOGIN_ASESOR');
    }
    
    setUser(userData);
  };

  const loginWithGoogle = async () => {
    if (!auth || !googleProvider) throw new Error('Firebase no está inicializado');
    const result = await signInWithPopup(auth, googleProvider);
    const userData = await createOrGetUserDocument(result.user);
    setUser(userData);
  };

  const register = async (email: string, password: string, isVeterinarian: boolean = false) => {
    if (!auth) throw new Error('Firebase no está inicializado');
    const result = await createUserWithEmailAndPassword(auth, email, password);
    
    const newUserData = {
      email: result.user.email,
      escliente: !isVeterinarian,
      esveterinario: isVeterinarian,
      esadministrador: false,
      esasesor: false,
      displayName: result.user.displayName || '',
      photoURL: result.user.photoURL || ''
    };
    
    await userService.createUser(result.user.uid, newUserData);
    const userData = { 
      uid: result.user.uid, 
      id: result.user.uid,
      createdAt: new Date(),
      updatedAt: new Date(),
      ...newUserData 
    };
    setUser(userData);
  };

  const logout = async () => {
    if (!auth) return;
    await signOut(auth);
    setUser(null);
    // Limpiar cache del perfil al cerrar sesión
    localStorage.removeItem('barfuss_user');
  };

  const resetPassword = async (email: string) => {
    if (!auth) throw new Error('Firebase no está inicializado');
    await sendPasswordResetEmail(auth, email);
  };

  useEffect(() => {
    // Solo ejecutar una vez
    if (authListenerSet) return;
    
    setAuthListenerSet(true);
    
    if (!auth) {
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      try {
        if (firebaseUser) {
          const userData = await createOrGetUserDocument(firebaseUser);
          setUser(userData);
        } else {
          setUser(null);
        }
        setLoading(false);
      } catch (error) {
        console.error('Error in onAuthStateChanged:', error);
        setUser(null);
        setLoading(false);
      }
    });

    return unsubscribe;
  }, []); // Solo ejecutar una vez, sin dependencias

  // Memorizar el value para evitar re-renders
  const value = React.useMemo(() => ({
    user,
    loading,
    setUser,
    login,
    loginWithGoogle,
    register,
    logout,
    resetPassword
  }), [user, loading]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};