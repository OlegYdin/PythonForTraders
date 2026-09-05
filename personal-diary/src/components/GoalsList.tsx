import { useState, useEffect } from 'react';
import { db, Goal } from '../db';

export default function GoalsList() {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);
  
  // Form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [deadline, setDeadline] = useState('');

  useEffect(() => {
    loadGoals();
  }, []);

  const loadGoals = async () => {
    const loadedGoals = await db.goals.orderBy('createdAt').reverse().toArray();
    setGoals(loadedGoals);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (editingGoal && editingGoal.id) {
      await db.goals.update(editingGoal.id, {
        title,
        description,
        deadline: deadline ? new Date(deadline) : undefined,
        updatedAt: new Date()
      });
    } else {
      const goal: Goal = {
        title,
        description,
        deadline: deadline ? new Date(deadline) : undefined,
        progress: 0,
        dailyLogs: [],
        createdAt: new Date(),
        updatedAt: new Date()
      };
      await db.goals.add(goal);
    }

    resetForm();
    loadGoals();
  };

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setDeadline('');
    setEditingGoal(null);
    setShowForm(false);
  };

  const editGoal = (goal: Goal) => {
    setEditingGoal(goal);
    setTitle(goal.title);
    setDescription(goal.description);
    setDeadline(goal.deadline ? new Date(goal.deadline).toISOString().split('T')[0] : '');
    setShowForm(true);
  };

  const deleteGoal = async (id: number) => {
    if (confirm('Вы уверены, что хотите удалить эту цель?')) {
      await db.goals.delete(id);
      loadGoals();
    }
  };

  const addDailyLog = async (goalId: number, logText: string) => {
    const goal = goals.find(g => g.id === goalId);
    if (!goal) return;

    const today = new Date().toISOString().split('T')[0];
    const existingLogIndex = goal.dailyLogs.findIndex(log => log.date === today);

    let updatedLogs = [...goal.dailyLogs];
    if (existingLogIndex >= 0) {
      updatedLogs[existingLogIndex] = {
        date: today,
        log: updatedLogs[existingLogIndex].log + '\n' + logText
      };
    } else {
      updatedLogs.push({ date: today, log: logText });
    }

    const newProgress = Math.min(100, goal.progress + 5);

    await db.goals.update(goalId, {
      dailyLogs: updatedLogs,
      progress: newProgress,
      updatedAt: new Date()
    });

    loadGoals();
  };

  const DailyLogForm = ({ goalId }: { goalId: number }) => {
    const [logText, setLogText] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (logText.trim()) {
        addDailyLog(goalId, logText);
        setLogText('');
      }
    };

    return (
      <form onSubmit={handleSubmit} style={{ marginTop: '10px' }}>
        <textarea
          placeholder="Что вы сделали сегодня для этой цели?"
          value={logText}
          onChange={(e) => setLogText(e.target.value)}
          rows={3}
          style={{
            width: '100%',
            padding: '8px',
            borderRadius: '4px',
            border: '1px solid #ddd',
            marginBottom: '8px'
          }}
        />
        <button type="submit" className="btn-primary" style={{ fontSize: '0.875rem', padding: '6px 12px' }}>
          ✅ Отметить прогресс
        </button>
      </form>
    );
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('ru-RU', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    }).format(date);
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2>🎯 Мои цели</h2>
        <button
          className="btn-primary"
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? 'Отмена' : '+ Новая цель'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="card">
          <h3 style={{ marginBottom: '15px' }}>{editingGoal ? 'Редактировать цель' : 'Новая цель'}</h3>
          
          <div style={{ marginBottom: '15px' }}>
            <input
              type="text"
              placeholder="Название цели"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              style={{
                width: '100%',
                padding: '10px',
                borderRadius: '6px',
                border: '1px solid #ddd'
              }}
              required
            />
          </div>

          <div style={{ marginBottom: '15px' }}>
            <textarea
              placeholder="Описание цели"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              style={{
                width: '100%',
                padding: '10px',
                borderRadius: '6px',
                border: '1px solid #ddd',
                resize: 'vertical'
              }}
              required
            />
          </div>

          <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', marginBottom: '5px', color: '#666' }}>
              Дедлайн (необязательно):
            </label>
            <input
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              style={{
                width: '100%',
                padding: '10px',
                borderRadius: '6px',
                border: '1px solid #ddd'
              }}
            />
          </div>

          <button type="submit" className="btn-primary" style={{ width: '100%' }}>
            {editingGoal ? 'Сохранить изменения' : 'Создать цель'}
          </button>
        </form>
      )}

      {goals.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', color: '#666' }}>
          Пока нет целей. Добавьте первую!
        </div>
      ) : (
        goals.map(goal => (
          <div key={goal.id} className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
              <h3 style={{ margin: 0 }}>🎯 {goal.title}</h3>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  onClick={() => goal.id && editGoal(goal)}
                  style={{
                    background: 'none',
                    border: 'none',
                    fontSize: '1.2rem',
                    cursor: 'pointer'
                  }}
                >
                  ✏️
                </button>
                <button
                  onClick={() => goal.id && deleteGoal(goal.id)}
                  style={{
                    background: 'none',
                    border: 'none',
                    fontSize: '1.2rem',
                    cursor: 'pointer'
                  }}
                >
                  🗑️
                </button>
              </div>
            </div>

            <p style={{ color: '#666', marginBottom: '10px' }}>{goal.description}</p>

            {goal.deadline && (
              <p style={{ fontSize: '0.875rem', color: '#999', marginBottom: '10px' }}>
                📅 Дедлайн: {formatDate(goal.deadline)}
              </p>
            )}

            <div style={{ marginBottom: '15px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                <span>Прогресс:</span>
                <span>{goal.progress}%</span>
              </div>
              <div style={{
                width: '100%',
                height: '10px',
                backgroundColor: '#e0e0e0',
                borderRadius: '5px',
                overflow: 'hidden'
              }}>
                <div style={{
                  width: `${goal.progress}%`,
                  height: '100%',
                  backgroundColor: goal.progress >= 100 ? '#4caf50' : '#4a90d9',
                  transition: 'width 0.3s ease'
                }} />
              </div>
            </div>

            <DailyLogForm goalId={goal.id!} />

            {goal.dailyLogs.length > 0 && (
              <div style={{ marginTop: '15px', paddingTop: '15px', borderTop: '1px solid #eee' }}>
                <h4 style={{ marginBottom: '10px' }}>📝 История прогресса:</h4>
                {goal.dailyLogs.slice().reverse().map((log, index) => (
                  <div key={index} style={{ marginBottom: '10px', padding: '10px', backgroundColor: '#f9f9f9', borderRadius: '4px' }}>
                    <strong>{log.date}</strong>
                    <p style={{ marginTop: '5px', whiteSpace: 'pre-wrap' }}>{log.log}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
}
