import { useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import ChatArea from '../../components/ChatArea';
import { useWorkspace } from '../../lib/workspace';
import { matutradeChatPath } from '../../lib/matutradePaths';

export default function MatuTradeChat() {
  const ws = useWorkspace();
  const location = useLocation();
  const navigate = useNavigate();
  const sentDraft = useRef(null);
  const sendRef = useRef(ws.send);
  sendRef.current = ws.send;

  useEffect(() => {
    if (ws.modelId !== 'matutrade') ws.setModelId('matutrade');
  }, [ws.modelId, ws.setModelId]);

  useEffect(() => {
    const draft = location.state?.draft;
    if (!draft || sentDraft.current === draft) return;
    sentDraft.current = draft;
    sendRef.current(draft);
    navigate(location.pathname, { replace: true, state: {} });
  }, [location.state, location.pathname, navigate]);

  const tradeModel = ws.models.find((item) => item.id === 'matutrade') || {
    id: 'matutrade',
    name: 'MatuTrade',
    tagline: 'Lee el mercado',
  };

  return (
    <div className="mt-chat">
      <ChatArea
        conversation={ws.active}
        messages={ws.messages}
        onSend={ws.send}
        onRegenerate={ws.regenerate}
        onContinue={ws.continueGeneration}
        onFeedback={ws.feedback}
        streaming={ws.streaming}
        loading={ws.loading}
        error={ws.error}
        isAuthenticated={ws.isAuthenticated}
        models={[tradeModel]}
        model={tradeModel}
        onModelChange={() => ws.setModelId('matutrade')}
        view="chats"
        plan={ws.plan}
        usage={ws.usage}
        onShare={ws.shareConversation}
        onPin={ws.pinConversation}
        onArchive={ws.archiveConversation}
        onDelete={ws.deleteConversation}
        onUpgrade={() => navigate('/usage')}
        onOpenUsage={() => navigate('/usage')}
        onSelectConversation={(id) => navigate(matutradeChatPath(id))}
        onNewChat={() => navigate(matutradeChatPath('new'))}
        onRenameTitle={ws.renameConversation}
      />
    </div>
  );
}
