import { AssistantChat } from './AssistantChat';

export function AssistantDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  if (!open) return null;
  return <>
    <button type="button" className="assistant-drawer-scrim" aria-label="Close APEX AI Chatbot" onClick={onClose}/>
    <aside className="assistant-drawer" role="dialog" aria-modal="true" aria-labelledby="assistant-drawer-title">
      <header className="assistant-drawer-header"><div className="assistant-drawer-brand"><span className="assistant-orb">✳</span><div><strong id="assistant-drawer-title">APEX AI</strong><small><i/>Ready to investigate</small></div></div><button className="assistant-drawer-close" type="button" aria-label="Close APEX AI Chatbot" onClick={onClose}>×</button></header>
      <div className="assistant-drawer-body"><AssistantChat/></div>
    </aside>
  </>;
}
