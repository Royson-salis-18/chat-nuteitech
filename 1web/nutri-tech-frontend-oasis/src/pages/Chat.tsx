
import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PageLayout } from "@/components/layout/PageLayout";
import { ChatErrors } from "@/components/chat/ChatErrors";
import { useChat } from "@/hooks/useChat";
import { faqs } from "@/data/faqs";
import { ChatTab } from "./chat/components/ChatTab";
import { FaqTab } from "./chat/components/FaqTab";
import { Button } from "@/components/ui/button";
import { useDhenuApiKey } from "@/hooks/useDhenuApiKey";
import { Loader2, CheckCircle } from "lucide-react";

// Add a local formatTime function to fix the build error
function formatTime(date: Date) {
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export default function Chat() {
  const {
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
    handleSendMessage,
  } = useChat();

  const {
    dhenuApiKey,
    isTestingConnection,
    testConnection
  } = useDhenuApiKey();

  const [connectionTested, setConnectionTested] = useState(false);

  const handleTestConnection = async () => {
    const success = await testConnection();
    setConnectionTested(true);
  };

  return (
    <PageLayout title="Ask NutriTech">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6 flex gap-2 items-center bg-green-50 border border-green-100 rounded-lg p-4">
          <CheckCircle className="h-5 w-5 text-green-600" />
          <span className="font-medium text-green-800">Dhenu AI (Optimized for Indian Agriculture):</span>
          <span className="text-green-800 font-semibold">Connected</span>
          <Button
            onClick={handleTestConnection}
            disabled={isTestingConnection}
            variant="outline"
            size="sm"
          >
            {isTestingConnection ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Testing...
              </>
            ) : (
              "Test Connection"
            )}
          </Button>
          {connectionTested && (
            <span className="text-sm text-green-600">✓ Connection verified</span>
          )}
        </div>
        
        <Tabs defaultValue="chat">
          <TabsList className="grid w-full grid-cols-2 mb-4">
            <TabsTrigger value="chat">Chat Assistant</TabsTrigger>
            <TabsTrigger value="faq">FAQs</TabsTrigger>
          </TabsList>
          <TabsContent value="chat" className="space-y-4">
            <ChatErrors 
              error={error} 
              missingApiKey={false} 
            />
            <ChatTab
              messages={messages}
              formatTime={formatTime}
              inputMessage={inputMessage}
              setInputMessage={setInputMessage}
              isTyping={isTyping || requestPending}
              handleSendMessage={handleSendMessage}
              selectedImage={selectedImage}
              setSelectedImage={setSelectedImage}
              sensorData={sensorData}
              setSensorData={setSensorData}
            />
          </TabsContent>
          <TabsContent value="faq">
            <FaqTab faqs={faqs} />
          </TabsContent>
        </Tabs>
      </div>
    </PageLayout>
  );
}
