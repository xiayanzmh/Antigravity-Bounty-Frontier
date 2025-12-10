import { createContext, useContext, useState, useEffect } from 'react';
import { store } from './store';
import type { User } from './store';

interface AuthContextType {
    user: User | null;
    login: (email: string) => boolean;
    register: (user: Omit<User, 'id'>) => void;
    logout: () => void;
    isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        // Check for existing session
        const storedUserId = localStorage.getItem('app_kaggle_user_id');
        if (storedUserId) {
            const foundUser = store.getUser(storedUserId);
            if (foundUser) {
                setUser(foundUser);
            }
        }
        setIsLoading(false);
    }, []);

    const login = (email: string) => {
        const foundUser = store.loginUser(email);
        if (foundUser) {
            setUser(foundUser);
            localStorage.setItem('app_kaggle_user_id', foundUser.id);
            return true;
        }
        return false;
    };

    const register = (userData: Omit<User, 'id'>) => {
        const newUser = store.registerUser(userData);
        setUser(newUser);
        localStorage.setItem('app_kaggle_user_id', newUser.id);
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem('app_kaggle_user_id');
    };

    return (
        <AuthContext.Provider value={{ user, login, register, logout, isLoading }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
