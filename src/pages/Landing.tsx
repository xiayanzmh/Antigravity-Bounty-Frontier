import { Link } from 'react-router-dom';

const Landing = () => {
    return (
        <div className="landing-container">
            <div className="landing-content">
                <h1 className="landing-title">Antigravity Bounty Frontier</h1>
                <p className="landing-subtitle">
                    Where visionaries meet skilled developers. Post bounties or hunt for exciting projects.
                </p>

                <div className="landing-buttons">
                    <Link to="/login" className="btn-primary">Login</Link>
                    <Link to="/register" className="btn-secondary">Join the Guild</Link>
                </div>
            </div>
        </div>
    );
};

export default Landing;
