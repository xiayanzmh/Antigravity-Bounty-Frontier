import { v4 as uuidv4 } from 'uuid';

// Types
export type UserRole = 'proposer' | 'developer';

export interface User {
    id: string;
    name: string;
    email: string;
    role: UserRole;
    skills: string[]; // For developers
    bio?: string;
}

export interface Proposal {
    id: string;
    authorId: string;
    title: string;
    description: string;
    category: string;
    requiredSkills: string[];
    status: 'open' | 'in-progress' | 'completed';
    createdAt: number;
}

export interface Application {
    id: string;
    proposalId: string;
    developerId: string;
    message: string;
    status: 'pending' | 'accepted' | 'rejected';
    createdAt: number;
}

// Mock Data
const MOCK_PROPOSALS: Proposal[] = [
    {
        id: '1',
        authorId: 'user-1',
        title: 'Eco-Friendly Food Tracker',
        description: 'An app to track carbon footprint of your meals. Needs AI image recognition.',
        category: 'Health & Environment',
        requiredSkills: ['React Native', 'Python', 'Machine Learning'],
        status: 'open',
        createdAt: Date.now()
    }
];

// Service Pattern
class MockStore {
    private users: User[] = [];
    private proposals: Proposal[] = [];
    private applications: Application[] = [];

    constructor() {
        this.load();
    }

    private load() {
        const data = localStorage.getItem('app_kaggle_db');
        if (data) {
            const parsed = JSON.parse(data);
            this.users = parsed.users || [];
            this.proposals = parsed.proposals || MOCK_PROPOSALS;
            this.applications = parsed.applications || [];
        } else {
            // Initialize with mock data
            this.proposals = MOCK_PROPOSALS;
            this.save();
        }
    }

    private save() {
        localStorage.setItem('app_kaggle_db', JSON.stringify({
            users: this.users,
            proposals: this.proposals,
            applications: this.applications
        }));
    }

    // User Actions
    registerUser(user: Omit<User, 'id'>): User {
        const newUser = { ...user, id: uuidv4() };
        this.users.push(newUser);
        this.save();
        return newUser;
    }

    loginUser(email: string): User | undefined {
        return this.users.find(u => u.email === email);
    }

    getUser(id: string): User | undefined {
        return this.users.find(u => u.id === id);
    }

    // Proposal Actions
    createProposal(proposal: Omit<Proposal, 'id' | 'createdAt' | 'status'>): Proposal {
        const newProposal = {
            ...proposal,
            id: uuidv4(),
            createdAt: Date.now(),
            status: 'open' as const
        };
        this.proposals.push(newProposal);
        this.save();
        return newProposal;
    }

    getProposals(): Proposal[] {
        return [...this.proposals];
    }

    // Application Actions
    applyToProposal(application: Omit<Application, 'id' | 'createdAt' | 'status'>): Application {
        const newApp = {
            ...application,
            id: uuidv4(),
            createdAt: Date.now(),
            status: 'pending' as const
        };
        this.applications.push(newApp);
        this.save();
        return newApp;
    }
}

export const store = new MockStore();
