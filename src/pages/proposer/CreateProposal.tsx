import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { store } from '../../services/store';
import { geminiService } from '../../services/gemini';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Sparkles, Loader2, Wand2 } from 'lucide-react';

export default function CreateProposal() {
    const [formData, setFormData] = useState({
        title: '',
        category: '',
        description: '',
        requiredSkills: [] as string[]
    });
    const [isEnhancing, setIsEnhancing] = useState(false);
    const navigate = useNavigate();

    const handleEnhance = async () => {
        if (!formData.description) return;
        setIsEnhancing(true);
        try {
            const enhanced = await geminiService.enhanceDescription(formData.description);
            const tags = await geminiService.generateTags(formData.description);

            setFormData(prev => ({
                ...prev,
                description: enhanced,
                requiredSkills: [...new Set([...prev.requiredSkills, ...tags])]
            }));
        } finally {
            setIsEnhancing(false);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        store.createProposal({
            ...formData,
            authorId: localStorage.getItem('app_kaggle_user_id') || '', // Should come from context really
            category: formData.category || 'General'
        });
        navigate('/proposer/dashboard');
    };

    return (
        <div className="max-w-2xl mx-auto">
            <div className="mb-8">
                <h1 className="text-3xl font-bold mb-2">Create New Mission</h1>
                <p className="text-slate-400">Describe your vision. Use our AI tools to refine it.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6 card">
                <Input
                    label="Project Title"
                    placeholder="e.g. Sustainable Food Tracker"
                    value={formData.title}
                    onChange={e => setFormData({ ...formData, title: e.target.value })}
                    required
                />

                <Input
                    label="Category"
                    placeholder="e.g. Health, Fintech, Education"
                    value={formData.category}
                    onChange={e => setFormData({ ...formData, category: e.target.value })}
                    required
                />

                <div className="space-y-2">
                    <div className="flex justify-between items-center">
                        <label className="text-sm font-medium text-slate-300">Description</label>
                        <button
                            type="button"
                            onClick={handleEnhance}
                            disabled={isEnhancing || !formData.description}
                            className="text-xs flex items-center gap-1 text-brand-accent hover:text-white transition-colors disabled:opacity-50"
                        >
                            {isEnhancing ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                            {isEnhancing ? 'Enhancing...' : 'Enhance with Gemini'}
                        </button>
                    </div>
                    <div className="relative">
                        <textarea
                            className="w-full h-40 px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-primary/50 focus:border-brand-primary transition-all resize-none"
                            placeholder="Describe your idea in detail..."
                            value={formData.description}
                            onChange={e => setFormData({ ...formData, description: e.target.value })}
                            required
                        />
                        {!formData.description && (
                            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-slate-600 pointer-events-none flex flex-col items-center gap-2">
                                <Wand2 className="w-6 h-6 opacity-50" />
                                <span className="text-sm">Start typing to unlock AI magic</span>
                            </div>
                        )}
                    </div>
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-300">Required Skills (Auto-generated or Manual)</label>
                    <div className="flex flex-wrap gap-2 p-3 bg-slate-900/50 rounded-lg border border-slate-700 min-h-[50px]">
                        {formData.requiredSkills.map(skill => (
                            <span key={skill} className="px-2 py-1 bg-brand-primary/20 text-brand-primary border border-brand-primary/30 rounded text-sm flex items-center gap-1">
                                {skill}
                                <button
                                    type="button"
                                    onClick={() => setFormData({ ...formData, requiredSkills: formData.requiredSkills.filter(s => s !== skill) })}
                                    className="hover:text-white"
                                >
                                    ×
                                </button>
                            </span>
                        ))}
                        <input
                            type="text"
                            placeholder="Add skill..."
                            className="bg-transparent outline-none text-sm min-w-[100px]"
                            onKeyDown={e => {
                                if (e.key === 'Enter') {
                                    e.preventDefault();
                                    const val = e.currentTarget.value.trim();
                                    if (val && !formData.requiredSkills.includes(val)) {
                                        setFormData(prev => ({ ...prev, requiredSkills: [...prev.requiredSkills, val] }));
                                        e.currentTarget.value = '';
                                    }
                                }
                            }}
                        />
                    </div>
                </div>

                <div className="pt-4 flex justify-end gap-4">
                    <Button type="button" variant="ghost" onClick={() => navigate('/proposer/dashboard')}>Cancel</Button>
                    <Button type="submit">Launch Mission</Button>
                </div>
            </form>
        </div>
    );
}
