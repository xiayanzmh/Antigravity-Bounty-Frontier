import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../services/auth';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { UserRole } from '../services/store';

const COMMON_SKILLS = [
    "React", "TypeScript", "Python", "Node.js", "Firebase",
    "UI/UX Design", "Machine Learning", "Mobile Dev", "DevOps"
];

export default function Register() {
    const [step, setStep] = useState<1 | 2>(1);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        role: 'proposer' as UserRole,
        skills: [] as string[]
    });

    const { register } = useAuth();
    const navigate = useNavigate();

    const handleSkillToggle = (skill: string) => {
        setFormData(prev => ({
            ...prev,
            skills: prev.skills.includes(skill)
                ? prev.skills.filter(s => s !== skill)
                : [...prev.skills, skill]
        }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (step === 1) {
            setStep(2);
        } else {
            register(formData);
            navigate(formData.role === 'developer' ? '/developer/market' : '/proposer/dashboard');
        }
    };

    return (
        <div className="max-w-md mx-auto mt-20 p-8 border border-slate-800 rounded-xl bg-slate-900/50 backdrop-blur-sm">
            <h2 className="text-2xl font-bold mb-6 text-center">
                {step === 1 ? 'Create Account' : (formData.role === 'developer' ? 'Your Expertise' : 'Complete Profile')}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-6">
                {step === 1 ? (
                    <>
                        <Input
                            label="Full Name"
                            value={formData.name}
                            onChange={(e) => setFormData(e.target.value ? { ...formData, name: e.target.value } : formData)}
                            required
                        />
                        <Input
                            label="Email"
                            type="email"
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            required
                        />
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-300">I am a...</label>
                            <div className="grid grid-cols-2 gap-4">
                                <div
                                    onClick={() => setFormData({ ...formData, role: 'proposer' })}
                                    className={`cursor-pointer p-4 border rounded-lg text-center transition-all ${formData.role === 'proposer' ? 'border-brand-primary bg-brand-primary/10 text-brand-primary' : 'border-slate-700 hover:border-slate-600'}`}
                                >
                                    <p className="font-bold">Proposer</p>
                                    <p className="text-xs text-slate-400 mt-1">I have a vision</p>
                                </div>
                                <div
                                    onClick={() => setFormData({ ...formData, role: 'developer' })}
                                    className={`cursor-pointer p-4 border rounded-lg text-center transition-all ${formData.role === 'developer' ? 'border-brand-accent bg-brand-accent/10 text-brand-accent' : 'border-slate-700 hover:border-slate-600'}`}
                                >
                                    <p className="font-bold">Developer</p>
                                    <p className="text-xs text-slate-400 mt-1">I can build it</p>
                                </div>
                            </div>
                        </div>
                    </>
                ) : (
                    <>
                        {formData.role === 'developer' ? (
                            <div className="space-y-3">
                                <label className="text-sm font-medium text-slate-300">Select your Skills</label>
                                <div className="flex flex-wrap gap-2">
                                    {COMMON_SKILLS.map(skill => (
                                        <button
                                            type="button"
                                            key={skill}
                                            onClick={() => handleSkillToggle(skill)}
                                            className={`px-3 py-1 rounded-full text-sm border transition-all ${formData.skills.includes(skill)
                                                    ? 'bg-brand-accent text-white border-brand-accent'
                                                    : 'bg-transparent text-slate-400 border-slate-700 hover:border-slate-500'
                                                }`}
                                        >
                                            {skill}
                                        </button>
                                    ))}
                                </div>
                                {formData.skills.length === 0 && <p className="text-xs text-yellow-500">Please select at least one skill</p>}
                            </div>
                        ) : (
                            <div className="text-center py-4">
                                <p className="text-slate-400">As a proposer, you're all set! Ready to launch your first mission?</p>
                            </div>
                        )}
                    </>
                )}

                <Button type="submit" className="w-full">
                    {step === 1 ? 'Next' : 'Complete Setup'}
                </Button>
            </form>
        </div>
    );
}
