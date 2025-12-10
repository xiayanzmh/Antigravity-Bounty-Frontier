import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../services/auth';
import { store } from '../../services/store';
import type { Proposal } from '../../services/store';
import { Plus, Clock, Users, ArrowRight } from 'lucide-react';
import { Button } from '../../components/ui/Button';

export default function ProposerDashboard() {
    const { user } = useAuth();
    const [proposals, setProposals] = React.useState<Proposal[]>([]);

    React.useEffect(() => {
        if (user) {
            const allProposals = store.getProposals();
            // Filter by author
            const myProposals = allProposals.filter(p => p.authorId === user.id);
            setProposals(myProposals);
        }
    }, [user]);

    return (
        <div className="space-y-8">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">
                        My Missions
                    </h1>
                    <p className="text-slate-400 mt-2">Manage your proposals and track progress.</p>
                </div>
                <Link to="/proposer/create">
                    <Button size="lg" className="rounded-full shadow-blue-500/20">
                        <Plus className="w-5 h-5" />
                        New Mission
                    </Button>
                </Link>
            </div>

            {proposals.length === 0 ? (
                <div className="text-center py-20 bg-slate-900/50 rounded-2xl border border-slate-800 border-dashed">
                    <div className="bg-slate-800/50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Plus className="w-8 h-8 text-slate-500" />
                    </div>
                    <h3 className="text-xl font-medium text-slate-300">No missions yet</h3>
                    <p className="text-slate-500 max-w-sm mx-auto mt-2 mb-6">
                        You haven't launched any missions. Start by creating a proposal to attract top developers.
                    </p>
                    <Link to="/proposer/create">
                        <Button variant="secondary">Create Proposal</Button>
                    </Link>
                </div>
            ) : (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {proposals.map(proposal => (
                        <div key={proposal.id} className="group card hover:border-brand-primary/50 transition-all hover:shadow-lg hover:shadow-brand-primary/10">
                            <div className="flex justify-between items-start mb-4">
                                <span className="text-xs font-bold px-2 py-1 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20">
                                    {proposal.category}
                                </span>
                                <span className={`text-xs px-2 py-1 rounded border ${proposal.status === 'open' ? 'bg-green-500/10 text-green-400 border-green-500/20' : 'bg-slate-800 text-slate-400 border-slate-700'
                                    }`}>
                                    {proposal.status.toUpperCase()}
                                </span>
                            </div>

                            <h3 className="text-xl font-bold text-slate-100 group-hover:text-blue-400 transition-colors mb-2 line-clamp-1">
                                {proposal.title}
                            </h3>
                            <p className="text-slate-400 text-sm mb-4 line-clamp-2">
                                {proposal.description}
                            </p>

                            <div className="border-t border-slate-800 pt-4 flex items-center justify-between text-sm text-slate-500">
                                <div className="flex items-center gap-4">
                                    <div className="flex items-center gap-1">
                                        <Clock className="w-4 h-4" />
                                        <span>Active</span>
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <Users className="w-4 h-4" />
                                        <span>0 Applicants</span>
                                    </div>
                                </div>
                                <ArrowRight className="w-4 h-4 -rotate-45 group-hover:rotate-0 transition-transform" />
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
