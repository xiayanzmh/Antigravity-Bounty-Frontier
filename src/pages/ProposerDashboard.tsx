import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { collection, query, orderBy, onSnapshot, addDoc, serverTimestamp, doc, setDoc } from 'firebase/firestore';
import { db } from '../firebase-config';
import { getAISuggestion as callGeminiAISuggestion } from '../services/gemini';

interface Bounty {
    id: string;
    title: string;
    summary: string;
    reward: number;
    deadline: string;
    status: 'open' | 'in-progress' | 'completed';
    proposerId: string;
    proposerName: string;
    createdAt: any;
    skillsRequired?: string[]; // Optional now as it might be only in detailed content
}

const ProposerDashboard = () => {
    const { currentUser, signOut } = useAuth();
    const navigate = useNavigate();
    const [bounties, setBounties] = useState<Bounty[]>([]);
    const [showNewBountyModal, setShowNewBountyModal] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!currentUser) {
            navigate('/login');
            return;
        }

        // Subscribe to bounties collection
        const q = query(collection(db, 'bounties'), orderBy('createdAt', 'desc'));
        const unsubscribe = onSnapshot(q, (snapshot) => {
            const bountiesData: Bounty[] = [];
            snapshot.forEach((doc) => {
                bountiesData.push({ id: doc.id, ...doc.data() } as Bounty);
            });
            setBounties(bountiesData);
            setLoading(false);
        });

        return () => unsubscribe();
    }, [currentUser, navigate]);

    const handleSignOut = async () => {
        try {
            await signOut();
            navigate('/');
        } catch (error) {
            console.error('Sign out error:', error);
        }
    };

    // Separate user's bounties and others
    const userBounties = bounties.filter(b => b.proposerId === currentUser?.uid);
    const otherBounties = bounties.filter(b => b.proposerId !== currentUser?.uid);

    return (
        <div className="dashboard-container">
            {/* Header */}
            <header className="dashboard-header">
                <h1 className="dashboard-title">Bounty Frontier</h1>
                <div className="dashboard-actions">
                    <button className="btn-primary" onClick={() => setShowNewBountyModal(true)}>
                        + New Bounty
                    </button>
                    <button className="btn-secondary" onClick={handleSignOut}>
                        Sign Out
                    </button>
                </div>
            </header>

            <div className="dashboard-content">
                {loading ? (
                    <div className="loading-message">Loading bounties...</div>
                ) : (
                    <>
                        {/* User's Bounties */}
                        {userBounties.length > 0 && (
                            <section className="bounty-section">
                                <h2 className="section-title">Your Bounties</h2>
                                <div className="bounty-grid">
                                    {userBounties.map((bounty) => (
                                        <BountyCard key={bounty.id} bounty={bounty} isOwn={true} />
                                    ))}
                                </div>
                            </section>
                        )}

                        {/* All Bounties */}
                        <section className="bounty-section">
                            <h2 className="section-title">All Guild Bounties</h2>
                            {otherBounties.length === 0 && userBounties.length === 0 ? (
                                <div className="empty-message">
                                    No bounties posted yet. Be the first to post a bounty!
                                </div>
                            ) : otherBounties.length === 0 ? (
                                <div className="empty-message">
                                    No other bounties available at the moment.
                                </div>
                            ) : (
                                <div className="bounty-grid">
                                    {otherBounties.map((bounty) => (
                                        <BountyCard key={bounty.id} bounty={bounty} isOwn={false} />
                                    ))}
                                </div>
                            )}
                        </section>
                    </>
                )}
            </div>

            {/* New Bounty Modal */}
            {showNewBountyModal && (
                <NewBountyModal
                    onClose={() => setShowNewBountyModal(false)}
                    currentUser={currentUser}
                />
            )}
        </div>
    );
};

// Bounty Card Component
const BountyCard = ({ bounty, isOwn }: { bounty: Bounty; isOwn: boolean }) => {
    return (
        <div className={`bounty-card ${isOwn ? 'own-bounty' : ''}`}>
            {isOwn && <div className="own-badge">Your Bounty</div>}

            <div className="bounty-header">
                <h3 className="bounty-title">{bounty.title}</h3>
                <span className={`bounty-status status-${bounty.status}`}>
                    {bounty.status.replace('-', ' ')}
                </span>
            </div>

            <div className="bounty-reward">
                <span className="reward-label">Reward:</span>
                <span className="reward-amount">₲{bounty.reward.toLocaleString()}</span>
            </div>

            <p className="bounty-description">{bounty.summary}</p>

            <div className="bounty-skills">
                {bounty.skillsRequired?.map((skill, index) => (
                    <span key={index} className="skill-badge">{skill}</span>
                ))}
            </div>

            <div className="bounty-footer">
                <span className="bounty-proposer">Posted by: {bounty.proposerName}</span>
                <span className="bounty-deadline">Deadline: {bounty.deadline}</span>
            </div>
        </div>
    );
};

// New Bounty Modal Component with AI Assistance
const NewBountyModal = ({ onClose, currentUser }: { onClose: () => void; currentUser: any }) => {
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        isFree: true,
        reward: '',
        platforms: [] as string[],
        urgency: 'can-wait' as 'can-wait' | 'need-soon' | 'need-now' | 'custom'
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [aiSuggestions, setAiSuggestions] = useState<{
        title?: { analysis?: string; suggestion?: string };
        description?: { analysis?: string; rewrite?: string; questions?: string[] };
    }>({});
    const [loadingSuggestion, setLoadingSuggestion] = useState('');
    const [descriptionAnswers, setDescriptionAnswers] = useState<Record<number, string>>({});

    // Get AI suggestion using Gemini API
    const handleGetAISuggestion = async (field: 'title' | 'description', value: string) => {
        if (!value.trim()) return;

        setLoadingSuggestion(field);

        try {
            const response = await callGeminiAISuggestion(field, value);
            setAiSuggestions(prev => ({
                ...prev,
                [field]: response
            }));
            // Reset answers if new description suggestion comes in
            if (field === 'description') {
                setDescriptionAnswers({});
            }
        } catch (error) {
            console.error('AI suggestion error:', error);
        } finally {
            setLoadingSuggestion('');
        }
    };

    const applyTitleSuggestion = () => {
        if (aiSuggestions.title?.suggestion) {
            setFormData(prev => ({ ...prev, title: aiSuggestions.title!.suggestion! }));
            setAiSuggestions(prev => ({ ...prev, title: undefined })); // Clear after applying
        }
    };

    const applyDescriptionChanges = () => {
        if (aiSuggestions.description?.rewrite) {
            let finalDescription = aiSuggestions.description.rewrite;

            // Append answered questions
            const answeredQuestions = Object.entries(descriptionAnswers)
                .filter(([_, answer]) => answer.trim())
                .map(([index, answer]) => {
                    const question = aiSuggestions.description!.questions![parseInt(index)];
                    return `\n\n**${question}**\n${answer}`;
                });

            if (answeredQuestions.length > 0) {
                finalDescription += answeredQuestions.join('');
            }

            setFormData(prev => ({ ...prev, description: finalDescription }));
            setAiSuggestions(prev => ({ ...prev, description: undefined })); // Clear after applying
            setDescriptionAnswers({});
        }
    };

    const handleAnswerChange = (index: number, value: string) => {
        setDescriptionAnswers(prev => ({ ...prev, [index]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!currentUser) {
            setError('You must be logged in to create a bounty');
            return;
        }

        if (formData.platforms.length === 0) {
            setError('Please select at least one platform');
            return;
        }

        if (!formData.isFree && (!formData.reward || parseFloat(formData.reward) <= 0)) {
            setError('Please enter a valid reward amount or mark as free bounty');
            return;
        }

        try {
            setLoading(true);
            setError('');

            // Map urgency to deadline
            const urgencyToDeadline = {
                'need-now': new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 1 month
                'need-soon': new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 3 months
                'can-wait': new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 6 months
                'custom': new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] // Default to 3 months for custom
            };

            // 1. Create a reference to generate an ID
            const newBountyRef = doc(collection(db, 'bounties'));
            const bountyId = newBountyRef.id;

            // 2. Prepare lightweight index data (for list view & status updates)
            const bountyIndexData = {
                id: bountyId, // Store ID in doc for easier retrieval
                title: formData.title,
                status: 'open',
                reward: formData.isFree ? 0 : parseFloat(formData.reward),
                isFree: formData.isFree,
                platforms: formData.platforms,
                urgency: formData.urgency,
                deadline: urgencyToDeadline[formData.urgency],
                proposerId: currentUser.uid,
                proposerName: currentUser.email || 'Anonymous',
                createdAt: serverTimestamp(),
                summary: formData.description.slice(0, 150) + (formData.description.length > 150 ? '...' : '')
            };

            // 3. Prepare heavy content data (for detail view)
            const bountyContentData = {
                id: bountyId,
                description: formData.description,
                skillsRequired: formData.platforms, // Keeping for compatibility or future use
                aiAnalysis: aiSuggestions.description?.analysis || null,
                questions: aiSuggestions.description?.questions || [],
                answers: descriptionAnswers
            };

            // 4. Write both documents atomically (or close to it)
            // Using setDoc to specify the ID we generated
            await setDoc(newBountyRef, bountyIndexData);
            await setDoc(doc(db, 'bounty_contents', bountyId), bountyContentData);

            onClose();
        } catch (err: any) {
            console.error('Error creating bounty:', err);
            setError('Failed to create bounty. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleBlur = (field: 'title' | 'description') => {
        const value = formData[field];
        if (value.trim()) {
            handleGetAISuggestion(field, value);
        }
    };

    const togglePlatform = (platform: string) => {
        setFormData(prev => ({
            ...prev,
            platforms: prev.platforms.includes(platform)
                ? prev.platforms.filter(p => p !== platform)
                : [...prev.platforms, platform]
        }));
    };

    return (
        <div className="modal-overlay">
            <div className="modal-content">
                <div className="modal-header">
                    <h2 className="modal-title">Post New Bounty</h2>
                    <button className="modal-close" onClick={onClose}>×</button>
                </div>

                {error && <div className="error-message">{error}</div>}

                <form onSubmit={handleSubmit} className="bounty-form">
                    {/* Title */}
                    <div className="form-group">
                        <label htmlFor="title">Bounty Title *</label>
                        <p className="field-hint">Make your project easy to understand to attract bounty hunters.</p>
                        <input
                            type="text"
                            id="title"
                            name="title"
                            value={formData.title}
                            onChange={handleChange}
                            onBlur={() => handleBlur('title')}
                            className="terminal-input"
                            required
                            disabled={loading}
                            placeholder="e.g., I need a website for my bakery"
                        />
                        {loadingSuggestion === 'title' && (
                            <div className="ai-suggestion loading">🤖 Analyzing your title...</div>
                        )}
                        {aiSuggestions.title && loadingSuggestion !== 'title' && (
                            <div className="ai-suggestion-box">
                                {aiSuggestions.title.analysis && (
                                    <div className="analysis-text">{aiSuggestions.title.analysis}</div>
                                )}
                                {aiSuggestions.title.suggestion && (
                                    <div className="suggestion-action">
                                        <div className="suggestion-text">
                                            <strong>Suggestion:</strong> {aiSuggestions.title.suggestion}
                                        </div>
                                        <button type="button" className="apply-btn" onClick={applyTitleSuggestion}>
                                            ✓ Apply
                                        </button>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Description */}
                    <div className="form-group">
                        <label htmlFor="description">Description *</label>
                        <textarea
                            id="description"
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            onBlur={() => handleBlur('description')}
                            className="terminal-input"
                            rows={4}
                            required
                            disabled={loading}
                            placeholder="Describe your project requirements, features, and expectations..."
                        />
                        {loadingSuggestion === 'description' && (
                            <div className="ai-suggestion loading">🤖 Analyzing your description...</div>
                        )}
                        {aiSuggestions.description && loadingSuggestion !== 'description' && (
                            <div className="ai-suggestion-box">
                                {aiSuggestions.description.analysis && (
                                    <div className="analysis-text">{aiSuggestions.description.analysis}</div>
                                )}

                                {aiSuggestions.description.rewrite && (
                                    <div className="suggestion-content">
                                        <div className="suggestion-label">✨ Polished Draft:</div>
                                        <div className="rewrite-preview">{aiSuggestions.description.rewrite}</div>
                                    </div>
                                )}

                                {aiSuggestions.description.questions && aiSuggestions.description.questions.length > 0 && (
                                    <div className="questions-section">
                                        <div className="suggestion-label">❓ Missing Details (Optional):</div>
                                        {aiSuggestions.description.questions.map((question, idx) => (
                                            <div key={idx} className="question-item">
                                                <div className="question-text">{question}</div>
                                                <input
                                                    type="text"
                                                    className="question-input"
                                                    placeholder="Your answer..."
                                                    value={descriptionAnswers[idx] || ''}
                                                    onChange={(e) => handleAnswerChange(idx, e.target.value)}
                                                />
                                            </div>
                                        ))}
                                    </div>
                                )}

                                <button type="button" className="apply-btn full-width" onClick={applyDescriptionChanges}>
                                    ✓ Apply Changes & Add Details
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Reward */}
                    <div className="form-group">
                        <label>Bounty Reward</label>
                        <div className="checkbox-group">
                            <label className="checkbox-label">
                                <input
                                    type="checkbox"
                                    checked={formData.isFree}
                                    onChange={(e) => setFormData({ ...formData, isFree: e.target.checked, reward: '' })}
                                    disabled={loading}
                                />
                                <span>Free Bounty (Open Source / Portfolio Project)</span>
                            </label>
                        </div>
                        {!formData.isFree && (
                            <>
                                <div className="reward-tiers">
                                    <label className={`reward-tier ${formData.reward === '500' ? 'selected' : ''}`}>
                                        <input
                                            type="radio"
                                            name="rewardTier"
                                            value="500"
                                            checked={formData.reward === '500'}
                                            onChange={(e) => setFormData({ ...formData, reward: e.target.value })}
                                            disabled={loading}
                                        />
                                        <div className="reward-tier-content">
                                            <span className="reward-tier-icon">💎</span>
                                            <div>
                                                <div className="reward-tier-name">Legendary Bounty</div>
                                                <div className="reward-tier-amount">₲500</div>
                                            </div>
                                        </div>
                                    </label>
                                    <label className={`reward-tier ${formData.reward === '250' ? 'selected' : ''}`}>
                                        <input
                                            type="radio"
                                            name="rewardTier"
                                            value="250"
                                            checked={formData.reward === '250'}
                                            onChange={(e) => setFormData({ ...formData, reward: e.target.value })}
                                            disabled={loading}
                                        />
                                        <div className="reward-tier-content">
                                            <span className="reward-tier-icon">🔮</span>
                                            <div>
                                                <div className="reward-tier-name">Mystic Bounty</div>
                                                <div className="reward-tier-amount">₲250</div>
                                            </div>
                                        </div>
                                    </label>
                                    <label className={`reward-tier ${formData.reward === '100' ? 'selected' : ''}`}>
                                        <input
                                            type="radio"
                                            name="rewardTier"
                                            value="100"
                                            checked={formData.reward === '100'}
                                            onChange={(e) => setFormData({ ...formData, reward: e.target.value })}
                                            disabled={loading}
                                        />
                                        <div className="reward-tier-content">
                                            <span className="reward-tier-icon">⚡</span>
                                            <div>
                                                <div className="reward-tier-name">Epic Bounty</div>
                                                <div className="reward-tier-amount">₲100</div>
                                            </div>
                                        </div>
                                    </label>
                                    <label className={`reward-tier ${formData.reward === '20' ? 'selected' : ''}`}>
                                        <input
                                            type="radio"
                                            name="rewardTier"
                                            value="20"
                                            checked={formData.reward === '20'}
                                            onChange={(e) => setFormData({ ...formData, reward: e.target.value })}
                                            disabled={loading}
                                        />
                                        <div className="reward-tier-content">
                                            <span className="reward-tier-icon">✨</span>
                                            <div>
                                                <div className="reward-tier-name">Rare Bounty</div>
                                                <div className="reward-tier-amount">₲20</div>
                                            </div>
                                        </div>
                                    </label>
                                    <label className={`reward-tier custom-tier ${!['500', '250', '100', '20'].includes(formData.reward) && formData.reward !== '' ? 'selected' : ''}`}>
                                        <input
                                            type="radio"
                                            name="rewardTier"
                                            value="custom"
                                            checked={!['500', '250', '100', '20', ''].includes(formData.reward)}
                                            onChange={() => setFormData({ ...formData, reward: 'custom' })}
                                            disabled={loading}
                                        />
                                        <div className="reward-tier-content">
                                            <span className="reward-tier-icon">🎯</span>
                                            <div>
                                                <div className="reward-tier-name">Custom Bounty</div>
                                                <input
                                                    type="number"
                                                    className="custom-reward-input"
                                                    placeholder="Enter amount"
                                                    value={!['500', '250', '100', '20', 'custom', ''].includes(formData.reward) ? formData.reward : ''}
                                                    onChange={(e) => setFormData({ ...formData, reward: e.target.value })}
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        if (formData.reward === 'custom' || ['500', '250', '100', '20'].includes(formData.reward)) {
                                                            setFormData({ ...formData, reward: '' });
                                                        }
                                                    }}
                                                    disabled={loading}
                                                    min="0"
                                                    step="0.01"
                                                />
                                            </div>
                                        </div>
                                    </label>
                                </div>
                            </>
                        )}
                    </div>

                    {/* Platform Selection */}
                    <div className="form-group">
                        <label>Target Platform *</label>
                        <p className="field-hint">Where do you want this app to run?</p>
                        <div className="platform-grid">
                            <button
                                type="button"
                                className={`platform-option ${formData.platforms.includes('Web App') ? 'selected' : ''}`}
                                onClick={() => togglePlatform('Web App')}
                                disabled={loading}
                            >
                                <span className="platform-icon">🌐</span>
                                <span className="platform-name">Web App</span>
                            </button>
                            <button
                                type="button"
                                className={`platform-option ${formData.platforms.includes('iOS') ? 'selected' : ''}`}
                                onClick={() => togglePlatform('iOS')}
                                disabled={loading}
                            >
                                <span className="platform-icon">📱</span>
                                <span className="platform-name">iOS</span>
                            </button>
                            <button
                                type="button"
                                className={`platform-option ${formData.platforms.includes('Android') ? 'selected' : ''}`}
                                onClick={() => togglePlatform('Android')}
                                disabled={loading}
                            >
                                <span className="platform-icon">🤖</span>
                                <span className="platform-name">Android</span>
                            </button>
                        </div>
                    </div>

                    {/* Urgency */}
                    <div className="form-group">
                        <label>Urgency *</label>
                        <div className="urgency-options-compact">
                            <label className={`urgency-option-compact ${formData.urgency === 'can-wait' ? 'selected' : ''}`}>
                                <input
                                    type="radio"
                                    name="urgency"
                                    value="can-wait"
                                    checked={formData.urgency === 'can-wait'}
                                    onChange={(e) => setFormData({ ...formData, urgency: e.target.value as any })}
                                    disabled={loading}
                                />
                                <span className="urgency-icon">🕐</span>
                                <span className="urgency-label">I can wait</span>
                                <span className="urgency-desc">~6 months</span>
                            </label>
                            <label className={`urgency-option-compact ${formData.urgency === 'need-soon' ? 'selected' : ''}`}>
                                <input
                                    type="radio"
                                    name="urgency"
                                    value="need-soon"
                                    checked={formData.urgency === 'need-soon'}
                                    onChange={(e) => setFormData({ ...formData, urgency: e.target.value as any })}
                                    disabled={loading}
                                />
                                <span className="urgency-icon">⚡</span>
                                <span className="urgency-label">Need soon</span>
                                <span className="urgency-desc">~3 months</span>
                            </label>
                            <label className={`urgency-option-compact ${formData.urgency === 'need-now' ? 'selected' : ''}`}>
                                <input
                                    type="radio"
                                    name="urgency"
                                    value="need-now"
                                    checked={formData.urgency === 'need-now'}
                                    onChange={(e) => setFormData({ ...formData, urgency: e.target.value as any })}
                                    disabled={loading}
                                />
                                <span className="urgency-icon">🔥</span>
                                <span className="urgency-label">Need now</span>
                                <span className="urgency-desc">~1 month</span>
                            </label>
                            <label className={`urgency-option-compact ${formData.urgency === 'custom' ? 'selected' : ''}`}>
                                <input
                                    type="radio"
                                    name="urgency"
                                    value="custom"
                                    checked={formData.urgency === 'custom'}
                                    onChange={(e) => setFormData({ ...formData, urgency: e.target.value as any })}
                                    disabled={loading}
                                />
                                <span className="urgency-icon">⚛️</span>
                                <span className="urgency-label">Custom</span>
                                <input
                                    type="date"
                                    className="custom-urgency-input"
                                    placeholder="Select deadline"
                                    onClick={(e) => e.stopPropagation()}
                                    disabled={loading || formData.urgency !== 'custom'}
                                />
                            </label>
                        </div>
                    </div>
                    <div className="modal-actions">
                        <button type="button" className="btn-secondary" onClick={onClose} disabled={loading}>
                            Cancel
                        </button>
                        <button type="submit" className="btn-primary" disabled={loading}>
                            {loading ? 'Posting...' : 'Post Bounty'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};
export default ProposerDashboard;
