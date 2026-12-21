import { useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import ChatArea from '../../components/ChatArea';
import { useWorkspace } from '../../lib/workspace';
import { magrookChatPath } from '../../lib/magrookPaths';

export default function MagrookChat() {
  const ws = useWorkspace();
  const location = useLocation();
  const navigate = useNavigate();
  const sentDraft = useRef(null);
  const sendRef = useRef(ws.send);
  sendRef.current = ws.send;

  useEffect(() => {
    if (ws.modelId !== 'magrook') ws.setModelId('magrook');
  }, [ws.modelId, ws.setModelId]);

  useEffect(() => {
    const draft = location.state?.draft;
    if (!draft || sentDraft.current === draft) return;
    sentDraft.current = draft;
    sendRef.current(draft);
    navigate(location.pathname, { replace: true, state: {} });
  }, [location.state, location.pathname, navigate]);

  const magrookModel = ws.models.find((item) => item.id === 'magrook') || {
    id: 'magrook',
    name: 'MaGrook',
    tagline: 'Lee el partido',
  };

  return (
    <div className="mg-chat">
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
        models={[magrookModel]}
        model={magrookModel}
        onModelChange={() => ws.setModelId('magrook')}
        view="chats"
        plan={ws.plan}
        usage={ws.usage}
        onShare={ws.shareConversation}
        onPin={ws.pinConversation}
        onArchive={ws.archiveConversation}
        onDelete={ws.deleteConversation}
        onUpgrade={() => navigate('/usage')}
        onOpenUsage={() => navigate('/usage')}
        onSelectConversation={(id) => navigate(magrookChatPath(id))}
        onNewChat={() => navigate(magrookChatPath('new'))}
        onRenameTitle={ws.renameConversation}
      />
    </div>
  );
}
