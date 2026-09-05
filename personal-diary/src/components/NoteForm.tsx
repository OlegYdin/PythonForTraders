import { useState, useRef } from 'react';
import { db, Note, MediaItem } from '../db';

interface NoteFormProps {
  defaultTags?: string[];
}

export default function NoteForm({ defaultTags = [] }: NoteFormProps) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tagsInput, setTagsInput] = useState(defaultTags.join(', '));
  const [goalId, setGoalId] = useState<number | undefined>(undefined);
  const [mediaItems, setMediaItems] = useState<MediaItem[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  const [isDictating, setIsDictating] = useState(false);
  
  const mediaInputRef = useRef<HTMLInputElement>(null);
  const audioRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const handleVoiceDictation = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      alert('Ваш браузер не поддерживает голосовой ввод');
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    
    recognition.lang = 'ru-RU';
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onstart = () => setIsDictating(true);
    recognition.onend = () => setIsDictating(false);

    recognition.onresult = (event: any) => {
      let interimTranscript = '';
      let finalTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += transcript;
        } else {
          interimTranscript += transcript;
        }
      }

      setContent(prev => prev + finalTranscript);
    };

    recognition.start();
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      audioRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const mediaItem: MediaItem = {
          id: Date.now().toString(),
          type: 'audio',
          blob: audioBlob,
          fileName: `voice-${Date.now()}.webm`
        };
        setMediaItems(prev => [...prev, mediaItem]);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (error) {
      console.error('Error accessing microphone:', error);
      alert('Не удалось получить доступ к микрофону');
    }
  };

  const stopRecording = () => {
    if (audioRecorderRef.current && isRecording) {
      audioRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files) return;

    Array.from(files).forEach(file => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const blob = new Blob([e.target?.result as ArrayBuffer], { type: file.type });
        const type: 'image' | 'video' | 'audio' = 
          file.type.startsWith('image/') ? 'image' :
          file.type.startsWith('video/') ? 'video' : 'audio';
        
        const mediaItem: MediaItem = {
          id: Date.now().toString() + Math.random(),
          type,
          blob,
          fileName: file.name
        };
        setMediaItems(prev => [...prev, mediaItem]);
      };
      reader.readAsArrayBuffer(file);
    });

    if (mediaInputRef.current) {
      mediaInputRef.current.value = '';
    }
  };

  const removeMedia = (id: string) => {
    setMediaItems(prev => prev.filter(item => item.id !== id));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const tags = tagsInput
      .split(',')
      .map(tag => tag.trim())
      .filter(tag => tag.length > 0);

    const note: Note = {
      title,
      content,
      tags: [...tags, ...defaultTags.filter(t => !tags.includes(t))],
      goalId,
      media: mediaItems,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    await db.notes.add(note);

    setTitle('');
    setContent('');
    setTagsInput(defaultTags.join(', '));
    setGoalId(undefined);
    setMediaItems([]);

    alert('Заметка сохранена!');
  };

  const loadGoals = async () => {
    const goals = await db.goals.toArray();
    return goals;
  };

  const [goals, setGoals] = useState<Awaited<ReturnType<typeof loadGoals>>>([]);

  useState(() => {
    loadGoals().then(setGoals);
  });

  return (
    <form onSubmit={handleSubmit} className="card">
      <h2 style={{ marginBottom: '15px' }}>✨ Новая запись</h2>

      <div style={{ marginBottom: '15px' }}>
        <input
          type="text"
          placeholder="Заголовок"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          style={{
            width: '100%',
            padding: '10px',
            borderRadius: '6px',
            border: '1px solid #ddd',
            fontSize: '1.1rem'
          }}
          required
        />
      </div>

      <div style={{ marginBottom: '15px' }}>
        <textarea
          placeholder="Содержание заметки..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={6}
          style={{
            width: '100%',
            padding: '10px',
            borderRadius: '6px',
            border: '1px solid #ddd',
            resize: 'vertical'
          }}
          required
        />
        <div style={{ marginTop: '10px', display: 'flex', gap: '10px' }}>
          <button
            type="button"
            className="btn-secondary"
            onClick={handleVoiceDictation}
            disabled={isDictating}
          >
            {isDictating ? '🎤 Запись...' : '🎤 Голосовой ввод'}
          </button>
        </div>
      </div>

      <div style={{ marginBottom: '15px' }}>
        <input
          type="text"
          placeholder="Теги (через запятую)"
          value={tagsInput}
          onChange={(e) => setTagsInput(e.target.value)}
          style={{
            width: '100%',
            padding: '10px',
            borderRadius: '6px',
            border: '1px solid #ddd'
          }}
        />
      </div>

      <div style={{ marginBottom: '15px' }}>
        <select
          value={goalId || ''}
          onChange={(e) => setGoalId(e.target.value ? Number(e.target.value) : undefined)}
          style={{
            width: '100%',
            padding: '10px',
            borderRadius: '6px',
            border: '1px solid #ddd'
          }}
        >
          <option value="">Без привязки к цели</option>
          {goals.map(goal => (
            <option key={goal.id} value={goal.id}>
              🎯 {goal.title}
            </option>
          ))}
        </select>
      </div>

      <div style={{ marginBottom: '15px' }}>
        <div style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => mediaInputRef.current?.click()}
          >
            📎 Фото/Видео
          </button>
          <button
            type="button"
            className={`btn-${isRecording ? 'primary' : 'secondary'}`}
            onClick={isRecording ? stopRecording : startRecording}
          >
            {isRecording ? '⏹️ Стоп' : '🎙️ Голосовая заметка'}
          </button>
        </div>
        <input
          ref={mediaInputRef}
          type="file"
          accept="image/*,video/*,audio/*"
          multiple
          onChange={handleFileSelect}
          style={{ display: 'none' }}
        />
      </div>

      {mediaItems.length > 0 && (
        <div style={{ marginBottom: '15px' }}>
          <h4>Прикреплённые файлы:</h4>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '10px' }}>
            {mediaItems.map(item => (
              <div key={item.id} style={{ position: 'relative' }}>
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
                <button
                  type="button"
                  onClick={() => removeMedia(item.id)}
                  style={{
                    position: 'absolute',
                    top: '5px',
                    right: '5px',
                    background: 'rgba(255,0,0,0.8)',
                    color: 'white',
                    border: 'none',
                    borderRadius: '50%',
                    width: '24px',
                    height: '24px',
                    cursor: 'pointer'
                  }}
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <button type="submit" className="btn-primary" style={{ width: '100%' }}>
        💾 Сохранить запись
      </button>
    </form>
  );
}
