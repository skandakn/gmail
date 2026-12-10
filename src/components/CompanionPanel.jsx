import React, { useState } from 'react';
import {
  IconCalendarColor,
  IconClose,
  IconKeepColor,
  IconPlus,
  IconTasksColor,
  IconTrash,
} from './Icons';

export default function CompanionPanel({
  activeTab,
  onSelectTab,
  companionData,
  onAddNote,
  onDeleteNote,
  onAddTask,
  onToggleTask,
  onDeleteTask,
}) {
  const [noteTitle, setNoteTitle] = useState('');
  const [noteText, setNoteText] = useState('');
  const [taskInput, setTaskInput] = useState('');

  const handleNoteSubmit = (e) => {
    e.preventDefault();
    if (!noteTitle.trim() && !noteText.trim()) return;
    onAddNote(noteTitle.trim() || 'Quick note', noteText.trim());
    setNoteTitle('');
    setNoteText('');
  };

  const handleTaskSubmit = (e) => {
    e.preventDefault();
    if (!taskInput.trim()) return;
    onAddTask(taskInput.trim());
    setTaskInput('');
  };

  return (
    <>
      {activeTab && (
        <aside className="companion-panel" aria-label="Workspace companion">
          <div className="quick-settings-header">
            <span style={{ fontSize: '15px', fontWeight: 600, textTransform: 'capitalize' }}>
              {activeTab}
            </span>
            <button
              type="button"
              className="icon-btn icon-btn-sm"
              onClick={() => onSelectTab(null)}
              title="Close panel"
            >
              <IconClose size={18} />
            </button>
          </div>

          <div className="quick-settings-body">
            {activeTab === 'calendar' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)' }}>
                  Today · Dec 10, 2026
                </div>
                {companionData.events.map((ev) => (
                  <div
                    key={ev.id}
                    style={{
                      padding: '10px 12px',
                      borderRadius: '10px',
                      borderLeft: `4px solid ${ev.color}`,
                      background: 'var(--bg-surface-secondary)',
                    }}
                  >
                    <div style={{ fontSize: '11.5px', fontWeight: 600, color: 'var(--text-muted)' }}>
                      {ev.time}
                    </div>
                    <div style={{ fontSize: '13.5px', fontWeight: 500, marginTop: '2px' }}>
                      {ev.title}
                    </div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>
                      {ev.location}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'keep' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <form
                  onSubmit={handleNoteSubmit}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '8px',
                    padding: '10px',
                    borderRadius: '10px',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <input
                    type="text"
                    placeholder="Title"
                    value={noteTitle}
                    onChange={(e) => setNoteTitle(e.target.value)}
                    style={{
                      border: 'none',
                      outline: 'none',
                      background: 'transparent',
                      color: 'var(--text-primary)',
                      fontWeight: 600,
                      fontSize: '13.5px',
                    }}
                  />
                  <textarea
                    rows={2}
                    placeholder="Take a note..."
                    value={noteText}
                    onChange={(e) => setNoteText(e.target.value)}
                    style={{
                      border: 'none',
                      outline: 'none',
                      background: 'transparent',
                      color: 'var(--text-primary)',
                      fontSize: '13px',
                      resize: 'vertical',
                    }}
                  />
                  <button
                    type="submit"
                    className="btn-primary"
                    style={{ height: '30px', fontSize: '12.5px', alignSelf: 'flex-end' }}
                  >
                    Save note
                  </button>
                </form>

                {companionData.notes.map((n) => (
                  <div
                    key={n.id}
                    style={{
                      padding: '12px',
                      borderRadius: '10px',
                      background: 'var(--bg-surface-secondary)',
                      border: '1px solid var(--border-subtle)',
                      position: 'relative',
                    }}
                  >
                    <button
                      type="button"
                      className="icon-btn icon-btn-xs"
                      style={{ position: 'absolute', top: '6px', right: '6px' }}
                      onClick={() => onDeleteNote(n.id)}
                      title="Delete note"
                    >
                      <IconTrash size={14} />
                    </button>
                    <div style={{ fontSize: '13.5px', fontWeight: 600, paddingRight: '24px' }}>
                      {n.title}
                    </div>
                    <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)', marginTop: '4px', lineHeight: 1.45 }}>
                      {n.text}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'tasks' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <form onSubmit={handleTaskSubmit} style={{ display: 'flex', gap: '6px' }}>
                  <input
                    type="text"
                    placeholder="Add a task..."
                    value={taskInput}
                    onChange={(e) => setTaskInput(e.target.value)}
                    style={{
                      flex: 1,
                      height: '34px',
                      padding: '0 10px',
                      borderRadius: '8px',
                      border: '1px solid var(--border-strong)',
                      background: 'transparent',
                      color: 'var(--text-primary)',
                      fontSize: '13px',
                      outline: 'none',
                    }}
                  />
                  <button type="submit" className="icon-btn icon-btn-sm" title="Add task">
                    <IconPlus size={18} />
                  </button>
                </form>

                {companionData.tasks.map((task) => (
                  <div
                    key={task.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '8px',
                      padding: '8px 10px',
                      borderRadius: '8px',
                      background: 'var(--bg-surface-secondary)',
                    }}
                  >
                    <label
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        fontSize: '13px',
                        cursor: 'pointer',
                        textDecoration: task.done ? 'line-through' : 'none',
                        color: task.done ? 'var(--text-muted)' : 'var(--text-primary)',
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={task.done}
                        onChange={() => onToggleTask(task.id)}
                      />
                      <span>{task.title}</span>
                    </label>
                    <button
                      type="button"
                      className="icon-btn icon-btn-xs"
                      onClick={() => onDeleteTask(task.id)}
                      title="Delete task"
                    >
                      <IconTrash size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </aside>
      )}

      <div className="companion-strip">
        <button
          type="button"
          className="icon-btn"
          title="Calendar"
          style={activeTab === 'calendar' ? { background: 'var(--bg-nav-active)' } : undefined}
          onClick={() => onSelectTab(activeTab === 'calendar' ? null : 'calendar')}
        >
          <IconCalendarColor size={20} />
        </button>
        <button
          type="button"
          className="icon-btn"
          title="Keep"
          style={activeTab === 'keep' ? { background: 'var(--bg-nav-active)' } : undefined}
          onClick={() => onSelectTab(activeTab === 'keep' ? null : 'keep')}
        >
          <IconKeepColor size={20} />
        </button>
        <button
          type="button"
          className="icon-btn"
          title="Tasks"
          style={activeTab === 'tasks' ? { background: 'var(--bg-nav-active)' } : undefined}
          onClick={() => onSelectTab(activeTab === 'tasks' ? null : 'tasks')}
        >
          <IconTasksColor size={20} />
        </button>
      </div>
    </>
  );
}
