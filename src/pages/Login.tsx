import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../services/auth';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';

export default function Login() {
    const [email, setEmail] = useState('');
    const [error, setError] = useState('');
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const success = login(email);
        if (success) {
            navigate('/');
        } else {
            setError('User not found. Please register first.');
        }
    };

    return (
        <div className="max-w-md mx-auto mt-20 p-8 border border-slate-800 rounded-xl bg-slate-900/50 backdrop-blur-sm">
            <h2 className="text-2xl font-bold mb-6 text-center bg-gradient-to-r from-blue-400 to-violet-400 bg-clip-text text-transparent">Welcome Back</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
                <Input
                    label="Email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="enter your email"
                    required
                />
                {error && <p className="text-red-400 text-sm">{error}</p>}
                <Button type="submit" className="w-full">Sign In</Button>
            </form>
            <div className="mt-4 text-center">
                <p className="text-slate-400 text-sm">
                    Don't have an account? <Link to="/register" className="text-brand-primary hover:underline">Register</Link>
                </p>
            </div>
        </div>
    );
}
