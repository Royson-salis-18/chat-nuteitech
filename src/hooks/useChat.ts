
import { useChatState } from "./useChatState";
<<<<<<< HEAD
import { useOpenAIApiKey } from "./useOpenAIApiKey";
=======
>>>>>>> dfcb9e1769ac0b39d415b5944bc8b8800a0e64af
import { useSendChatMessage } from "./useSendChatMessage";

export function useChat() {
  const {
    messages,
    setMessages,
    inputMessage,
    setInputMessage,
    isTyping,
    setIsTyping,
    error,
    setError,
    missingApiKey,
    setMissingApiKey,
    requestPending,
    setRequestPending,
    selectedImage,
    setSelectedImage,
    sensorData,
    setSensorData,
  } = useChatState();

<<<<<<< HEAD
  const { openAIApiKey, saveApiKey, clearApiKey } = useOpenAIApiKey();
=======
>>>>>>> dfcb9e1769ac0b39d415b5944bc8b8800a0e64af
  const { handleSendMessage } = useSendChatMessage();

  const handleSendMessageWrapper = (e: React.FormEvent) =>
    handleSendMessage(
      {
        messages,
        inputMessage,
        selectedImage,
        sensorData,
<<<<<<< HEAD
        openAIApiKey,
=======
>>>>>>> dfcb9e1769ac0b39d415b5944bc8b8800a0e64af
        setMessages,
        setInputMessage,
        setIsTyping,
        setRequestPending,
        setSelectedImage,
        setSensorData,
        setError,
        setMissingApiKey,
      },
      e
    );

  return {
    messages,
    inputMessage,
    setInputMessage,
    isTyping,
    error,
    missingApiKey,
    requestPending,
    selectedImage,
    setSelectedImage,
    sensorData,
    setSensorData,
    handleSendMessage: handleSendMessageWrapper,
<<<<<<< HEAD
    openAIApiKey,
    saveApiKey,
    clearApiKey,
=======
>>>>>>> dfcb9e1769ac0b39d415b5944bc8b8800a0e64af
  };
}
