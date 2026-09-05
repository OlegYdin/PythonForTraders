import { useState, useEffect } from 'react';
import { db, Note } from '../db';

interface NoteListProps {
  filterTag?: string;
}

export default function NoteList({ filterTag = '' }: NoteListProps) {
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadNotes();
  }, [filterTag]);

  const loadNotes = async () => {
    setLoading(true);
    let query = db.notes.orderBy('createdAt').reverse();
    
    if (filterTag) {
      query = db.notes.where('tags').anyOf(filterTag).reverse();
    }
    
    const loadedNotes = await query.toArray();
    setNotes(loadedNotes);
    setLoading(false);
  };

  const deleteNote = async (id: number) => {
    if (confirm('Вы уверены, что хотите удалить эту запись?')) {
      await db.notes.delete(id);
      loadNotes();
    }
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('ru-RU', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  if (loading) {
    return <div className="card">Загрузка...</div>;
  }

  return (
    <div>
      {notes.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', color: '#666' }}>
          {filterTag ? `Нет записей с тегом "${filterTag}"` : 'Пока нет записей. Создайте первую!'}
        </div>
      ) : (
        notes.map(note => (
          <div key={note.id} className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
              <h3 style={{ margin: 0 }}>{note.title}</h3>
              <button
                onClick={() => note.id && deleteNote(note.id)}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: '1.5rem',
                  cursor: 'pointer',
                  color: '#999'
                }}
              >
                🗑️
              </button>
            </div>

            <p style={{ color: '#666', fontSize: '0.875rem', marginBottom: '10px' }}>
              {formatDate(note.createdAt)}
            </p>

            {note.tags.length > 0 && (
              <div style={{ marginBottom: '10px' }}>
                {note.tags.map(tag => (
                  <span key={tag} className="tag">#{tag}</span>
                ))}
              </div>
            )}

            <p style={{ whiteSpace: 'pre-wrap', marginBottom: '15px' }}>{note.content}</p>

            {note.media.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '10px' }}>
                {note.media.map(item => (
                  <div key={item.id}>
                    {item.type === 'image' && (
                      <img
                        src={URL.createObjectURL(item.blob)}
                        alt={item.fileName}
                        className="media-preview"
                      />
                    )}
                    {item.type === 'video' && (
                      <video
                        src={URL.createObjectURL(item.blob)}
                        controls
                        className="media-preview"
                      />
                    )}
                    {item.type === 'audio' && (
                      <audio
                        src={URL.createObjectURL(item.blob)}
                        controls
                        className="audio-player"
                      />
                    )}
                  </div>
                ))}
              </div>
            )}

            {note.goalId && (
              <div style={{ marginTop: '10px', padding: '10px', backgroundColor: '#f0f7ff', borderRadius: '6px' }}>
                🎯 Привязано к цели
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
}
