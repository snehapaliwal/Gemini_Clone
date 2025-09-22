import { createContext, useCallback, useMemo, useState } from "react";
import { generateText } from "../config/gemini";

export const AppContext = createContext({
  chats: [],
  currentChatId: null,
  loading: false,
  sendMessage: async () => {},
  newChat: () => {},
  selectChat: () => {},
});

const createEmptyChat = () => ({ id: crypto.randomUUID(), title: "New chat", messages: [] });

const ContextProvider = (props) => {
  const [chats, setChats] = useState([createEmptyChat()]);
  const [currentChatId, setCurrentChatId] = useState(() => chats[0].id);
  const [loading, setLoading] = useState(false);

  const currentChatIndex = useMemo(() => chats.findIndex(c => c.id === currentChatId), [chats, currentChatId]);

  const newChat = useCallback(() => {
    const chat = createEmptyChat();
    setChats(prev => [chat, ...prev]);
    setCurrentChatId(chat.id);
  }, []);

  const selectChat = useCallback((id) => {
    setCurrentChatId(id);
  }, []);

  const sendMessage = useCallback(async (prompt) => {
    if (!prompt?.trim() || loading) return;
    setLoading(true);
    const userMsg = { role: 'user', content: prompt.trim() };
    setChats(prev => {
      const copy = [...prev];
      const idx = copy.findIndex(c => c.id === currentChatId);
      if (idx === -1) return prev;
      const chat = { ...copy[idx] };
      chat.messages = [...chat.messages, userMsg];
      if (chat.title === 'New chat') chat.title = prompt.trim().slice(0, 30);
      copy[idx] = chat;
      return copy;
    });

    try {
      const answer = await generateText(prompt.trim());
      const assistantMsg = { role: 'assistant', content: answer };
      setChats(prev => {
        const copy = [...prev];
        const idx = copy.findIndex(c => c.id === currentChatId);
        if (idx === -1) return prev;
        const chat = { ...copy[idx] };
        chat.messages = [...chat.messages, assistantMsg];
        copy[idx] = chat;
        return copy;
      });
    } catch (e) {
      const errMsg = { role: 'assistant', content: 'Failed to get response. Check API key or console.' };
      setChats(prev => {
        const copy = [...prev];
        const idx = copy.findIndex(c => c.id === currentChatId);
        if (idx === -1) return prev;
        const chat = { ...copy[idx] };
        chat.messages = [...chat.messages, errMsg];
        copy[idx] = chat;
        return copy;
      });
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [currentChatId, loading]);

  const contextValue = { chats, currentChatId, loading, sendMessage, newChat, selectChat };

  return (
    <AppContext.Provider value={contextValue}>
      {props.children}
    </AppContext.Provider>
  );
};

export default ContextProvider