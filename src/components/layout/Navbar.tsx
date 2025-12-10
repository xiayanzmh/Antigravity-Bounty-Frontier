import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../services/auth';
import { Sparkles, LayoutDashboard, Search, LogOut, PlusCircle } from 'lucide-react';

export function Navbar() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    return (
        <nav className="border-b border-slate-800 bg-slate-950/80 backdrop-blur-md sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    <div className="flex items-center gap-2">
                        <Link to="/" className="flex items-center gap-2 text-brand-primary font-bold text-xl">
                            <Sparkles className="w-6 h-6" />
                            <span>TrueMission</span>
                        </Link>
                    </div>

                    <div className="flex items-center gap-4">
                        {user ? (
                            <>
                                {user.role === 'proposer' && (
                                    <Link to="/proposer/dashboard" className="text-slate-300 hover:text-white flex items-center gap-2 text-sm font-medium">
                                        <LayoutDashboard className="w-4 h-4" />
                                        Dashboard
                                    </Link>
                                )}
                                {user.role === 'developer' && (
                                    <Link to="/developer/market" className="text-slate-300 hover:text-white flex items-center gap-2 text-sm font-medium">
                                        <Search className="w-4 h-4" />
                                        Marketplace
                                    </Link>
                                )}
                                <div className="h-6 w-px bg-slate-800 mx-2"></div>
                                <div className="flex items-center gap-3">
                                    <span className="text-sm text-slate-400">{user.name}</span>
                                    <button onClick={handleLogout} className="text-slate-400 hover:text-white">
                                        <LogOut className="w-5 h-5" />
                                    </button>
                                </div>
                            </>
                        ) : (
                            <div className="flex items-center gap-4">
                                <Link to="/login" className="text-slate-300 hover:text-white text-sm font-medium">Sign In</Link>
                                <Link to="/register" className="btn-primary text-sm">Get Started</Link>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
}
