import { useTheme } from '../context/ThemeContext';

const ThemeToggle = () => {
    const { theme, setTheme } = useTheme();

    return (
        <div className="theme-toggle">
            <button
                className={`theme-option ${theme === 'default' ? 'active' : ''}`}
                onClick={() => setTheme('default')}
                title="Default Theme"
            >
                ☀️
            </button>
            <button
                className={`theme-option ${theme === 'mandalorian' ? 'active' : ''}`}
                onClick={() => setTheme('mandalorian')}
                title="Mandalorian Theme"
            >
                🎯
            </button>
        </div>
    );
};

export default ThemeToggle;
