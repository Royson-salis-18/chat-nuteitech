
import { Message, SensorData } from "@/types/chat";
import { sendDhenuMessage } from "@/utils/dhenuChat";
import { useToast } from "@/hooks/use-toast";

interface SendChatMessageParams {
  messages: Message[];
  inputMessage: string;
  selectedImage: string | null;
  sensorData: SensorData | null;
  setMessages: React.Dispatch<React.SetStateAction<Message[]>>;
  setInputMessage: React.Dispatch<React.SetStateAction<string>>;
  setIsTyping: React.Dispatch<React.SetStateAction<boolean>>;
  setRequestPending: React.Dispatch<React.SetStateAction<boolean>>;
  setSelectedImage: React.Dispatch<React.SetStateAction<string | null>>;
  setSensorData: React.Dispatch<React.SetStateAction<SensorData | null>>;
  setError: React.Dispatch<React.SetStateAction<string | null>>;
  setMissingApiKey: React.Dispatch<React.SetStateAction<boolean>>;
}

export function useSendChatMessage() {
  const { toast } = useToast();

  const handleSendMessage = async ({
    messages,
    inputMessage,
    selectedImage,
    sensorData,
    setMessages,
    setInputMessage,
    setIsTyping,
    setRequestPending,
    setSelectedImage,
    setSensorData,
    setError,
    setMissingApiKey,
  }: SendChatMessageParams, e: React.FormEvent) => {
    e.preventDefault();
    if (
      (!inputMessage.trim() && !selectedImage) ||
      (messages.length && messages[messages.length - 1].sender === "pending")
    )
      return;

    setError(null);
    setMissingApiKey(false);

    let userContent = inputMessage.trim();
    if (selectedImage) {
      userContent = inputMessage.trim()
        ? `${inputMessage.trim()}\n[Image attached for analysis]`
        : "Please analyze this crop image";
    }

    const userMessage: Message = {
      id: Date.now().toString(),
      content: userContent,
      sender: "user" as const,
      timestamp: new Date(),
      imageUrl: selectedImage || undefined,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputMessage("");
    setIsTyping(true);
    setRequestPending(true);

    // Add pending message to show loading state
    const pendingMessageId = (Date.now() + 1).toString();
    setMessages((prev) => [
      ...prev,
      {
        id: pendingMessageId,
        content: "...",
        sender: "pending" as const,
        timestamp: new Date(),
      },
    ]);

    try {
      console.log("Using Dhenu AI for chat");
      const { content, isRecommendation } = await sendDhenuMessage({
        messages,
        inputMessage,
        selectedImage,
        sensorData,
      });

      const aiResponse: Message = {
        id: pendingMessageId,
        content,
        sender: "assistant" as const,
        timestamp: new Date(),
        isRecommendation,
      };

      setMessages((prev) => 
        prev.map((msg) => 
          msg.id === pendingMessageId ? aiResponse : msg
        )
      );

      setSelectedImage(null);
      setSensorData(null);
    } catch (error: any) {
      console.error("Error in chat message handling:", error);

      setMessages((prev) => prev.filter((msg) => msg.id !== pendingMessageId));

      setError(error.message || "Failed to get AI response. Please try again.");
      toast({
        title: "Error",
        description: error.message || "Failed to get AI response. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsTyping(false);
      setRequestPending(false);
    }
  };

  return { handleSendMessage };
}
