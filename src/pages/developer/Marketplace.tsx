import React from 'react';
import { useAuth } from '../../services/auth';
import { store } from '../../services/store';
import type { Proposal } from '../../services/store';
import { Button } from '../../components/ui/Button';
import { Search, Code2, ArrowRight } from 'lucide-react';

export default function Marketplace() {
    const { user } = useAuth();
    const [proposals, setProposals] = React.useState<Proposal[]>([]);
    const [searchTerm, setSearchTerm] = React.useState('');

    React.useEffect(() => {
        setProposals(store.getProposals());
    }, []);

    const filteredProposals = proposals.filter(p =>
        p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.requiredSkills.some(skill => skill.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    return (
        <div className="space-y-8">
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-violet-900/50 to-blue-900/50 border border-slate-800 p-8">
                <div className="relative z-10">
                    <h1 className="text-4xl font-bold mb-4">Find Your Mission</h1>
                    <p className="text-xl text-slate-300 mb-8 max-w-2xl">
                        Browse requests from visionaries and pick the one that matches your elite skills.
                    </p>

                    <div className="relative max-w-lg">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                        <input
                            type="text"
                            placeholder="Search by skill (e.g. React) or keyword..."
                            className="w-full pl-10 pr-4 py-3 bg-slate-950/50 border border-slate-700 rounded-xl focus:ring-2 focus:ring-brand-accent/50 focus:border-brand-accent outline-none text-slate-100 placeholder-slate-500"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>
                <div className="absolute top-0 right-0 w-96 h-96 bg-brand-accent/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
                {filteredProposals.map(proposal => {
                    const matchCount = user?.skills?.filter(s => proposal.requiredSkills.includes(s)).length || 0;
                    const isMatch = matchCount > 0;

                    return (
                        <div key={proposal.id} className="card hover:border-brand-accent/50 transition-all group flex flex-col">
                            <div className="flex justify-between items-start mb-2">
                                <span className="text-xs font-bold px-2 py-1 rounded bg-slate-800 text-slate-400">
                                    {proposal.category}
                                </span>
                                {isMatch && (
                                    <span className="text-xs font-bold px-2 py-1 rounded bg-green-500/10 text-green-400 border border-green-500/20">
                                        {matchCount} Skill Match
                                    </span>
                                )}
                            </div>

                            <h3 className="text-2xl font-bold mb-2 group-hover:text-brand-accent transition-colors">
                                {proposal.title}
                            </h3>
                            <p className="text-slate-400 mb-6 flex-grow line-clamp-3">
                                {proposal.description}
                            </p>

                            <div className="space-y-4">
                                <div className="flex flex-wrap gap-2">
                                    {proposal.requiredSkills.map(skill => (
                                        <span key={skill} className={`text-xs px-2 py-1 rounded border ${user?.skills?.includes(skill)
                                            ? 'bg-brand-accent/10 text-brand-accent border-brand-accent/20'
                                            : 'bg-slate-800/50 text-slate-500 border-slate-700'
                                            }`}>
                                            {skill}
                                        </span>
                                    ))}
                                </div>

                                <div className="pt-4 border-t border-slate-800 flex justify-between items-center">
                                    <div className="flex items-center gap-2 text-sm text-slate-500">
                                        <Code2 className="w-4 h-4" />
                                        <span>Proposal by {store.getUser(proposal.authorId)?.name || 'Anonymous'}</span>
                                    </div>
                                    <Button size="sm" variant={isMatch ? 'secondary' : 'outline'}>
                                        View Details <ArrowRight className="w-4 h-4 ml-1" />
                                    </Button>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
