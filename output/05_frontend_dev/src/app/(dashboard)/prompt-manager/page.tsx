'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { usePrompts } from '@/hooks/usePrompts';
import { useAgents } from '@/hooks/useAgents';

type AgentFormState = { name: string; description: string };

export default function PromptManagerPage() {
  const { agents, loading: agentsLoading, error: agentsError, createAgent, updateAgent, deleteAgent } = useAgents();
  const { prompts, loading: promptsLoading, error: promptsError, createPrompt, updatePrompt, deletePrompt, activatePrompt } = usePrompts();

  const [selectedAgentId, setSelectedAgentId] = useState<string>('orchestrator');

  // 에이전트 추가 폼
  const [showAgentForm, setShowAgentForm] = useState(false);
  const [agentForm, setAgentForm] = useState<AgentFormState>({ name: '', description: '' });
  const [agentFormError, setAgentFormError] = useState<string | null>(null);

  // 에이전트 편집 폼
  const [editingAgentId, setEditingAgentId] = useState<string | null>(null);
  const [editAgentForm, setEditAgentForm] = useState<AgentFormState>({ name: '', description: '' });
  const [editAgentError, setEditAgentError] = useState<string | null>(null);

  // 프롬프트 추가/편집 폼
  const [showPromptForm, setShowPromptForm] = useState(false);
  const [newPromptName, setNewPromptName] = useState('');
  const [newPromptContent, setNewPromptContent] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editContent, setEditContent] = useState('');

  const [actionError, setActionError] = useState<string | null>(null);

  const selectedAgent = agents.find((a) => a.id === selectedAgentId);
  const filteredPrompts = prompts.filter((p) => p.agentId === selectedAgentId);
  const loading = agentsLoading || promptsLoading;

  // ── 에이전트 추가 ──────────────────────────────────
  const handleCreateAgent = async () => {
    if (!agentForm.name.trim() || !agentForm.description.trim()) {
      setAgentFormError('이름과 설명을 모두 입력하세요.');
      return;
    }
    setAgentFormError(null);
    try {
      const created = await createAgent({ name: agentForm.name.trim(), description: agentForm.description.trim() });
      setAgentForm({ name: '', description: '' });
      setShowAgentForm(false);
      setSelectedAgentId(created.id);
    } catch (e) {
      setAgentFormError(e instanceof Error ? e.message : '에이전트 추가에 실패했습니다.');
    }
  };

  // ── 에이전트 편집 시작 ────────────────────────────
  const handleStartEditAgent = (agent: { id: string; name: string; description: string }) => {
    setEditingAgentId(agent.id);
    setEditAgentForm({ name: agent.name, description: agent.description });
    setEditAgentError(null);
  };

  // ── 에이전트 편집 저장 ────────────────────────────
  const handleSaveEditAgent = async () => {
    if (!editingAgentId) return;
    if (!editAgentForm.name.trim()) {
      setEditAgentError('에이전트 이름을 입력하세요.');
      return;
    }
    setEditAgentError(null);
    try {
      await updateAgent(editingAgentId, { name: editAgentForm.name.trim(), description: editAgentForm.description.trim() });
      setEditingAgentId(null);
    } catch (e) {
      setEditAgentError(e instanceof Error ? e.message : '에이전트 수정에 실패했습니다.');
    }
  };

  // ── 에이전트 삭제 ──────────────────────────────────
  const handleDeleteAgent = async (id: string) => {
    if (!confirm('이 에이전트를 삭제하시겠습니까?\n연결된 프롬프트는 유지됩니다.')) return;
    try {
      await deleteAgent(id);
      setSelectedAgentId('orchestrator');
    } catch (e) {
      setActionError(e instanceof Error ? e.message : '에이전트 삭제에 실패했습니다.');
    }
  };

  // ── 프롬프트 추가 ──────────────────────────────────
  const handleCreatePrompt = async () => {
    if (!newPromptName.trim() || !newPromptContent.trim()) return;
    try {
      await createPrompt({ agentId: selectedAgentId, name: newPromptName.trim(), content: newPromptContent.trim() });
      setNewPromptName('');
      setNewPromptContent('');
      setShowPromptForm(false);
    } catch (e) {
      setActionError(e instanceof Error ? e.message : '프롬프트 추가에 실패했습니다.');
    }
  };

  // ── 프롬프트 편집 저장 ─────────────────────────────
  const handleSaveEdit = async () => {
    if (!editingId) return;
    try {
      await updatePrompt(editingId, { name: editName, content: editContent });
      setEditingId(null);
    } catch (e) {
      setActionError(e instanceof Error ? e.message : '수정에 실패했습니다.');
    }
  };

  // ── 프롬프트 삭제 ──────────────────────────────────
  const handleDeletePrompt = async (id: string) => {
    if (!confirm('이 프롬프트를 삭제하시겠습니까?')) return;
    try {
      await deletePrompt(id);
    } catch (e) {
      setActionError(e instanceof Error ? e.message : '삭제에 실패했습니다.');
    }
  };

  // ── 활성화 ─────────────────────────────────────────
  const handleActivate = async (id: string) => {
    try {
      await activatePrompt(id);
    } catch (e) {
      setActionError(e instanceof Error ? e.message : '활성화에 실패했습니다.');
    }
  };

  const error = agentsError || promptsError || actionError;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">에이전트 오케스트레이션 프롬프트 관리</h1>
          <p className="text-sm text-gray-500 mt-0.5">에이전트를 추가하고, 에이전트별 시스템 프롬프트를 관리합니다</p>
        </div>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded text-red-700 text-sm">{error}</div>
      )}

      {loading ? (
        <div className="text-center py-16 text-gray-400 text-sm">불러오는 중...</div>
      ) : (
        <div className="flex gap-6">
          {/* ── 에이전트 패널 ── */}
          <div className="w-60 shrink-0 space-y-1">
            <div className="flex items-center justify-between px-2 mb-2">
              <p className="text-xs font-semibold text-gray-400 uppercase">에이전트</p>
              <button
                onClick={() => { setShowAgentForm((v) => !v); setAgentFormError(null); }}
                className="text-xs text-blue-600 hover:text-blue-800 font-medium"
              >
                {showAgentForm ? '취소' : '+ 추가'}
              </button>
            </div>

            {/* 에이전트 추가 폼 */}
            {showAgentForm && (
              <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg space-y-2 mb-2">
                <input
                  type="text"
                  value={agentForm.name}
                  onChange={(e) => setAgentForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="에이전트 이름"
                  className="w-full border border-gray-300 rounded px-2 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <textarea
                  value={agentForm.description}
                  onChange={(e) => setAgentForm((f) => ({ ...f, description: e.target.value }))}
                  placeholder="에이전트 역할 설명"
                  rows={2}
                  className="w-full border border-gray-300 rounded px-2 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                />
                {agentFormError && <p className="text-xs text-red-600">{agentFormError}</p>}
                <button
                  onClick={handleCreateAgent}
                  className="w-full py-1 bg-blue-600 text-white text-xs rounded hover:bg-blue-700 transition-colors"
                >
                  추가
                </button>
              </div>
            )}

            {/* 에이전트 목록 */}
            {agents.map((agent) => {
              const count = prompts.filter((p) => p.agentId === agent.id).length;
              const isSelected = selectedAgentId === agent.id;
              const isEditingThis = editingAgentId === agent.id;

              // 인라인 편집 모드
              if (isEditingThis) {
                return (
                  <div key={agent.id} className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg space-y-2">
                    <input
                      type="text"
                      value={editAgentForm.name}
                      onChange={(e) => setEditAgentForm((f) => ({ ...f, name: e.target.value }))}
                      placeholder="에이전트 이름"
                      className="w-full border border-gray-300 rounded px-2 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                      autoFocus
                    />
                    <textarea
                      value={editAgentForm.description}
                      onChange={(e) => setEditAgentForm((f) => ({ ...f, description: e.target.value }))}
                      placeholder="에이전트 역할 설명"
                      rows={2}
                      className="w-full border border-gray-300 rounded px-2 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                    />
                    {editAgentError && <p className="text-xs text-red-600">{editAgentError}</p>}
                    <div className="flex gap-1">
                      <button
                        onClick={handleSaveEditAgent}
                        className="flex-1 py-1 bg-blue-600 text-white text-xs rounded hover:bg-blue-700 transition-colors"
                      >
                        저장
                      </button>
                      <button
                        onClick={() => setEditingAgentId(null)}
                        className="flex-1 py-1 bg-gray-100 text-gray-600 text-xs rounded hover:bg-gray-200 transition-colors"
                      >
                        취소
                      </button>
                    </div>
                  </div>
                );
              }

              return (
                <div key={agent.id} className="group relative">
                  <button
                    onClick={() => { setSelectedAgentId(agent.id); setShowPromptForm(false); setEditingId(null); setActionError(null); }}
                    className={`w-full text-left px-3 py-2.5 rounded-lg text-sm transition-colors
                      ${isSelected ? 'bg-blue-600 text-white' : 'text-gray-700 hover:bg-gray-100'}`}
                  >
                    <div className="flex items-center gap-1.5">
                      <span className="font-medium truncate">{agent.name}</span>
                      {agent.isBuiltin && (
                        <span className={`text-xs px-1 rounded ${isSelected ? 'bg-blue-500 text-blue-100' : 'bg-gray-200 text-gray-500'}`}>
                          기본
                        </span>
                      )}
                    </div>
                    <div className={`text-xs mt-0.5 ${isSelected ? 'text-blue-200' : 'text-gray-400'}`}>
                      프롬프트 {count}개
                    </div>
                  </button>

                  {/* 커스텀 에이전트: 편집(✎) + 삭제(✕) 버튼 */}
                  {!agent.isBuiltin && (
                    <div className="absolute right-2 top-2.5 hidden group-hover:flex items-center gap-1">
                      <button
                        onClick={(e) => { e.stopPropagation(); handleStartEditAgent(agent); }}
                        className="text-xs text-blue-400 hover:text-blue-600 px-1"
                        title="에이전트 이름 수정"
                      >
                        ✎
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); handleDeleteAgent(agent.id); }}
                        className="text-xs text-red-400 hover:text-red-600 px-1"
                        title="에이전트 삭제"
                      >
                        ✕
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* ── 프롬프트 패널 ── */}
          <div className="flex-1 space-y-4">
            {selectedAgent && (
              <Card>
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold text-gray-800">{selectedAgent.name}</p>
                      {selectedAgent.isBuiltin && (
                        <span className="text-xs px-1.5 py-0.5 bg-gray-100 text-gray-500 rounded">기본 에이전트</span>
                      )}
                    </div>
                    <p className="text-xs text-gray-500 mt-0.5">{selectedAgent.description}</p>
                  </div>
                  <Button size="sm" onClick={() => { setShowPromptForm(true); setEditingId(null); }}>
                    + 프롬프트 추가
                  </Button>
                </div>
              </Card>
            )}

            {/* 프롬프트 추가 폼 */}
            {showPromptForm && (
              <Card>
                <div className="space-y-3">
                  <p className="text-sm font-semibold text-gray-800">새 프롬프트</p>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">프롬프트 이름</label>
                    <input
                      type="text"
                      value={newPromptName}
                      onChange={(e) => setNewPromptName(e.target.value)}
                      placeholder="예: 심화 분석 프롬프트"
                      className="w-full border border-gray-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">프롬프트 내용</label>
                    <textarea
                      value={newPromptContent}
                      onChange={(e) => setNewPromptContent(e.target.value)}
                      rows={8}
                      placeholder="시스템 프롬프트 내용을 입력하세요..."
                      className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm font-mono leading-relaxed focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y"
                    />
                  </div>
                  <div className="flex gap-2 justify-end">
                    <Button variant="secondary" size="sm" onClick={() => setShowPromptForm(false)}>취소</Button>
                    <Button size="sm" onClick={handleCreatePrompt}>저장</Button>
                  </div>
                </div>
              </Card>
            )}

            {filteredPrompts.length === 0 && !showPromptForm && (
              <div className="text-center py-12 text-gray-400 text-sm">
                등록된 프롬프트가 없습니다. 위에서 추가하세요.
              </div>
            )}

            {filteredPrompts.map((p) => (
              <Card key={p.id}>
                {editingId === p.id ? (
                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">프롬프트 이름</label>
                      <input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="w-full border border-gray-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">프롬프트 내용</label>
                      <textarea
                        value={editContent}
                        onChange={(e) => setEditContent(e.target.value)}
                        rows={10}
                        className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm font-mono leading-relaxed focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y"
                      />
                    </div>
                    <div className="flex gap-2 justify-end">
                      <Button variant="secondary" size="sm" onClick={() => setEditingId(null)}>취소</Button>
                      <Button size="sm" onClick={handleSaveEdit}>저장</Button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-sm font-semibold text-gray-800">{p.name}</p>
                        {p.isActive && (
                          <span className="text-xs px-2 py-0.5 rounded-full bg-green-100 text-green-700 font-medium">활성</span>
                        )}
                        <p className="text-xs text-gray-400">
                          수정일: {new Date(p.updatedAt).toLocaleString('ko-KR')}
                        </p>
                      </div>
                      <div className="flex gap-1.5 shrink-0">
                        {!p.isActive && (
                          <button
                            onClick={() => handleActivate(p.id)}
                            className="text-xs px-2.5 py-1 rounded border border-green-200 text-green-600 hover:bg-green-50 transition-colors"
                          >
                            활성화
                          </button>
                        )}
                        <button
                          onClick={() => { setEditingId(p.id); setEditName(p.name); setEditContent(p.content); }}
                          className="text-xs px-2.5 py-1 rounded border border-gray-300 text-gray-600 hover:bg-gray-50 transition-colors"
                        >
                          편집
                        </button>
                        <button
                          onClick={() => handleDeletePrompt(p.id)}
                          className="text-xs px-2.5 py-1 rounded border border-red-200 text-red-500 hover:bg-red-50 transition-colors"
                        >
                          삭제
                        </button>
                      </div>
                    </div>
                    <pre className="text-xs text-gray-700 bg-gray-50 rounded-lg p-3 whitespace-pre-wrap leading-relaxed font-mono max-h-48 overflow-y-auto">
                      {p.content}
                    </pre>
                  </div>
                )}
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
