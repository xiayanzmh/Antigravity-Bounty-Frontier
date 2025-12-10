import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

// Comprehensive skillset list for Bounty Hunters
const SKILLSETS = {
    'Frontend Development': [
        'React', 'Vue.js', 'Angular', 'Svelte', 'Next.js',
        'HTML/CSS', 'JavaScript', 'TypeScript', 'Tailwind CSS', 'UI/UX Design'
    ],
    'Backend Development': [
        'Node.js', 'Python', 'Java', 'Go', 'Ruby',
        'PHP', 'C#', '.NET', 'Django', 'Flask', 'Express.js'
    ],
    'Mobile Development': [
        'React Native', 'Flutter', 'Swift', 'Kotlin',
        'iOS Development', 'Android Development', 'Xamarin'
    ],
    'Database & Data': [
        'PostgreSQL', 'MongoDB', 'MySQL', 'Redis', 'Firebase',
        'GraphQL', 'SQL', 'Data Analysis', 'ETL', 'BigQuery'
    ],
    'DevOps & Cloud': [
        'AWS', 'Google Cloud', 'Azure', 'Docker', 'Kubernetes',
        'CI/CD', 'Terraform', 'Jenkins', 'Linux', 'Nginx'
    ],
    'AI & Machine Learning': [
        'TensorFlow', 'PyTorch', 'Machine Learning', 'Deep Learning',
        'NLP', 'Computer Vision', 'LLMs', 'Data Science'
    ],
    'Blockchain & Web3': [
        'Solidity', 'Ethereum', 'Smart Contracts', 'Web3.js',
        'DeFi', 'NFTs', 'Blockchain Development'
    ],
    'Other': [
        'Game Development', 'Unity', 'Unreal Engine',
        'Cybersecurity', 'Testing/QA', 'Technical Writing'
    ]
};

const RoleSelection = () => {
    const [selectedRole, setSelectedRole] = useState<'hunter' | 'proposer' | null>(null);
    const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
    const navigate = useNavigate();

    const handleRoleSelect = (role: 'hunter' | 'proposer') => {
        setSelectedRole(role);
        if (role === 'proposer') {
            // Proposers don't need skillset selection, go directly to dashboard
            console.log('Entering as Project Proposer');
            // TODO: Navigate to proposer dashboard
            navigate('/proposer/dashboard');
        }
    };

    const handleSkillsetSubmit = () => {
        console.log('Bounty Hunter with skills:', selectedSkills);
        // TODO: Save skills to user profile and navigate to hunter dashboard
        navigate('/hunter/marketplace');
    };

    const toggleSkill = (skill: string) => {
        setSelectedSkills(prev =>
            prev.includes(skill)
                ? prev.filter(s => s !== skill)
                : [...prev, skill]
        );
    };

    return (
        <div className="auth-container">
            <div className="auth-card role-selection-card">
                {!selectedRole ? (
                    <>
                        <h1 className="auth-title">Choose Your Path</h1>
                        <p className="auth-subtitle">How would you like to use Antigravity Bounty Frontier?</p>

                        <div className="role-selector-large">
                            <button
                                className="role-card"
                                onClick={() => handleRoleSelect('hunter')}
                            >
                                <div className="role-icon-large">🎯</div>
                                <h2 className="role-name-large">Bounty Hunter</h2>
                                <p className="role-desc-large">
                                    Find exciting projects, showcase your skills, and earn rewards by completing bounties
                                </p>
                                <div className="role-action">Enter as Hunter →</div>
                            </button>

                            <button
                                className="role-card"
                                onClick={() => handleRoleSelect('proposer')}
                            >
                                <div className="role-icon-large">💡</div>
                                <h2 className="role-name-large">Project Proposer</h2>
                                <p className="role-desc-large">
                                    Post your project ideas, set bounties, and find talented developers to bring your vision to life
                                </p>
                                <div className="role-action">Enter as Proposer →</div>
                            </button>
                        </div>
                    </>
                ) : (
                    <>
                        <h1 className="auth-title">Select Your Skillsets</h1>
                        <p className="auth-subtitle">Help us match you with relevant bounties</p>

                        <div className="form-group">
                            <label>Your Expertise ({selectedSkills.length} selected)</label>
                            <p className="skill-hint">Select all skills that match your expertise</p>

                            <div className="skillset-container">
                                {Object.entries(SKILLSETS).map(([category, skills]) => (
                                    <div key={category} className="skill-category">
                                        <h3 className="skill-category-title">{category}</h3>
                                        <div className="skill-grid">
                                            {skills.map(skill => (
                                                <button
                                                    key={skill}
                                                    type="button"
                                                    className={`skill-tag ${selectedSkills.includes(skill) ? 'selected' : ''}`}
                                                    onClick={() => toggleSkill(skill)}
                                                >
                                                    {skill}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="role-selection-actions">
                            <button
                                className="btn-secondary"
                                onClick={() => setSelectedRole(null)}
                            >
                                ← Back
                            </button>
                            <button
                                className="btn-primary"
                                onClick={handleSkillsetSubmit}
                                disabled={selectedSkills.length === 0}
                            >
                                Continue to Marketplace
                            </button>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default RoleSelection;
