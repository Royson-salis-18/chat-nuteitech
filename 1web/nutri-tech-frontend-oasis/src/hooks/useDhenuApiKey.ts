
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

const HARDCODED_DHENU_KEY = "dh-UnORqIEvSWVBHUt_NhsDttNJGc3hGs1Uf-9uaiW8gAU";

export function getDhenuApiKey() {
  return HARDCODED_DHENU_KEY;
}

export function useDhenuApiKey() {
  const [dhenuApiKey] = useState<string>(HARDCODED_DHENU_KEY);
  const [isTestingConnection, setIsTestingConnection] = useState(false);
  const { toast } = useToast();

  const testConnection = async (): Promise<boolean> => {
    setIsTestingConnection(true);
    
    try {
      const response = await fetch("https://api.dhenu.ai/v1/models", {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${HARDCODED_DHENU_KEY}`,
          "Content-Type": "application/json",
        },
      });
      
      if (response.ok) {
        console.log("Dhenu AI connection test successful!");
        return true;
      } else {
        const errorText = await response.text();
        console.error("Dhenu AI connection test failed:", errorText);
        return false;
      }
    } catch (error) {
      console.error("Dhenu AI connection test error:", error);
      return false;
    } finally {
      setIsTestingConnection(false);
    }
  };

  return { 
    dhenuApiKey, 
    isTestingConnection,
    testConnection 
  };
}
