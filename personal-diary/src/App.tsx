import { useState } from 'react';
import NoteForm from './components/NoteForm';
import NoteList from './components/NoteList';
import GoalsList from './components/GoalsList';

type Tab = 'notes' | 'goals' | 'work';

function App() {
  const [activeTab, setActiveTab] = useState<Tab>('notes');
  const [searchTag, setSearchTag] = useState<string>('');

  return (
    <div className="container">
      <header style={{ marginBottom: '30px', textAlign: 'center' }}>
        <h1 style={{ color: '#4a90d9', marginBottom: '10px' }}>📔 Мой Дневник</h1>
        <p style={{ color: '#666' }}>Ваши заметки, цели и рабочие задачи в одном месте</p>
      </header>

      <nav style={{ marginBottom: '20px', display: 'flex', gap: '10px', justifyContent: 'center' }}>
        <button
          className={`btn-${activeTab === 'notes' ? 'primary' : 'secondary'}`}
          onClick={() => setActiveTab('notes')}
        >
          📝 Заметки
        </button>
        <button
          className={`btn-${activeTab === 'goals' ? 'primary' : 'secondary'}`}
          onClick={() => setActiveTab('goals')}
        >
          🎯 Цели
        </button>
        <button
          className={`btn-${activeTab === 'work' ? 'primary' : 'secondary'}`}
          onClick={() => setActiveTab('work')}
        >
          💼 Работа
        </button>
      </nav>

      {activeTab === 'notes' && (
        <div>
          <NoteForm />
          <div style={{ marginTop: '20px' }}>
            <input
              type="text"
              placeholder="Поиск по тегу..."
              value={searchTag}
              onChange={(e) => setSearchTag(e.target.value)}
              style={{
                width: '100%',
                padding: '10px',
                borderRadius: '6px',
                border: '1px solid #ddd',
                marginBottom: '20px'
              }}
            />
          </div>
          <NoteList filterTag={searchTag} />
        </div>
      )}

      {activeTab === 'goals' && <GoalsList />}

      {activeTab === 'work' && (
        <div>
          <NoteForm defaultTags={['работа']} />
          <div style={{ marginTop: '20px' }}>
            <h2 style={{ marginBottom: '15px' }}>💼 Рабочие заметки</h2>
          </div>
          <NoteList filterTag="работа" />
        </div>
      )}
    </div>
  );
}

export default App;
