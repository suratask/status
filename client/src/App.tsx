import { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { ReminderList } from './components/ReminderList';
import { Settings } from './components/Settings';
import { useStore } from './store/useStore';

function App() {
  const [searchQuery, setSearchQuery] = useState('');
  const [showSettings, setShowSettings] = useState(false);
  const { theme, setTheme } = useStore();

  useEffect(() => {
    // Initialize theme on mount
    const savedTheme = localStorage.getItem('theme') as 'light' | 'dark' | 'system' | null;
    if (savedTheme) {
      setTheme(savedTheme);
    } else {
      setTheme('system');
    }
  }, [setTheme]);

  useEffect(() => {
    // Save theme to localStorage
    localStorage.setItem('theme', theme);
  }, [theme]);

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header onSearch={setSearchQuery} onOpenSettings={() => setShowSettings(true)} />
        <main className="flex-1 overflow-y-auto p-6">
          <ReminderList searchQuery={searchQuery} />
        </main>
      </div>
      <Settings open={showSettings} onOpenChange={setShowSettings} />
    </div>
  );
}

export default App;
