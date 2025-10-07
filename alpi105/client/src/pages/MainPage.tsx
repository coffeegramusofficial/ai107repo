import { useState, useRef, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import Header from "@/components/Header";
import PromptInput from "@/components/PromptInput";
import LoadingAnimation from "@/components/LoadingAnimation";
import type { AIRequest, AIResponse, Message } from "@shared/schema";
import { Copyright, User, Scale, Trash2, ThumbsUp, ThumbsDown, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import ReactMarkdown from "react-markdown";

const STORAGE_KEY = "electrolaw_chat_history";
const RATINGS_KEY = "electrolaw_ratings";

type MessageRating = {
  messageIndex: number;
  rating: "helpful" | "not_helpful";
};

export default function MainPage() {
  const [messages, setMessages] = useState<Message[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [ratings, setRatings] = useState<Map<number, "helpful" | "not_helpful">>(() => {
    try {
      const saved = localStorage.getItem(RATINGS_KEY);
      if (saved) {
        const ratingsArray: MessageRating[] = JSON.parse(saved);
        return new Map(ratingsArray.map((r) => [r.messageIndex, r.rating]));
      }
    } catch {}
    return new Map();
  });
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    } catch (error) {
      console.error("Failed to save chat history:", error);
    }
  }, [messages]);

  useEffect(() => {
    try {
      const ratingsArray: MessageRating[] = Array.from(ratings.entries()).map(
        ([messageIndex, rating]) => ({ messageIndex, rating })
      );
      localStorage.setItem(RATINGS_KEY, JSON.stringify(ratingsArray));
    } catch (error) {
      console.error("Failed to save ratings:", error);
    }
  }, [ratings]);

  const mutation = useMutation({
    mutationFn: async (data: AIRequest) => {
      const res = await apiRequest("POST", "/api/chat", data);
      return await res.json() as AIResponse;
    },
    onSuccess: (data) => {
      setMessages(prev => [...prev, { role: "assistant", content: data.response }]);
    },
    onError: (error: Error) => {
      setMessages(prev => [...prev, { 
        role: "assistant", 
        content: `❌ Ошибка: ${error.message || "Произошла ошибка при обработке запроса"}` 
      }]);
    },
  });

  const handleSubmit = async (prompt: string) => {
    const userMessage: Message = { role: "user", content: prompt };
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    
    mutation.mutate({
      messages: updatedMessages,
    });
  };

  const handleRating = (messageIndex: number, rating: "helpful" | "not_helpful") => {
    setRatings((prev) => {
      const newRatings = new Map(prev);
      if (newRatings.get(messageIndex) === rating) {
        newRatings.delete(messageIndex);
      } else {
        newRatings.set(messageIndex, rating);
      }
      return newRatings;
    });
  };

  const handleExpandThought = () => {
    handleSubmit("развить мысль");
  };

  const clearHistory = () => {
    setMessages([]);
    setRatings(new Map());
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(RATINGS_KEY);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      
      <main className="container mx-auto max-w-4xl px-4 flex-1 flex flex-col pb-4">
        {messages.length > 0 && (
          <div className="flex justify-end py-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={clearHistory}
              className="gap-2"
            >
              <Trash2 className="h-4 w-4" />
              Очистить историю
            </Button>
          </div>
        )}
        <div className="flex-1 overflow-y-auto py-6 space-y-6">
          {messages.length === 0 ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-center space-y-3">
                <h2 className="text-3xl font-bold tracking-tight">
                  С чего начнем?
                </h2>
                <p className="text-muted-foreground">
                  Задайте вопрос по российскому праву
                </p>
              </div>
            </div>
          ) : (
            <>
              {messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex gap-4 ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  {msg.role === "assistant" && (
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                      <Scale className="w-5 h-5 text-primary" />
                    </div>
                  )}
                  <div className={`max-w-[80%] ${msg.role === "user" ? "" : "space-y-2"}`}>
                    <div
                      className={`rounded-2xl px-4 py-3 ${
                        msg.role === "user"
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted"
                      }`}
                    >
                      {msg.role === "assistant" ? (
                        <div className="prose prose-sm dark:prose-invert max-w-none legal-content">
                          <ReactMarkdown>{msg.content}</ReactMarkdown>
                        </div>
                      ) : (
                        <p className="text-sm">{msg.content}</p>
                      )}
                    </div>
                    {msg.role === "assistant" && (
                      <div className="flex items-center gap-2">
                        <div className="flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            className={`h-7 px-2 ${
                              ratings.get(idx) === "helpful"
                                ? "bg-green-500/10 text-green-600 dark:text-green-500"
                                : "text-muted-foreground hover:text-green-600 dark:hover:text-green-500"
                            }`}
                            onClick={() => handleRating(idx, "helpful")}
                          >
                            <ThumbsUp className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className={`h-7 px-2 ${
                              ratings.get(idx) === "not_helpful"
                                ? "bg-red-500/10 text-red-600 dark:text-red-500"
                                : "text-muted-foreground hover:text-red-600 dark:hover:text-red-500"
                            }`}
                            onClick={() => handleRating(idx, "not_helpful")}
                          >
                            <ThumbsDown className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                        {idx === messages.length - 1 && !mutation.isPending && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 px-3 gap-1.5 text-xs text-primary hover:text-primary hover:bg-primary/10"
                            onClick={handleExpandThought}
                          >
                            <Sparkles className="h-3.5 w-3.5" />
                            Развить мысль
                          </Button>
                        )}
                      </div>
                    )}
                  </div>
                  {msg.role === "user" && (
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                      <User className="w-5 h-5 text-primary-foreground" />
                    </div>
                  )}
                </div>
              ))}
              {mutation.isPending && (
                <div className="flex gap-4">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                    <Scale className="w-5 h-5 text-primary" />
                  </div>
                  <div className="bg-muted rounded-2xl px-4 py-3">
                    <LoadingAnimation />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </>
          )}
        </div>

        <div className="pt-4 border-t">
          <PromptInput
            onSubmit={handleSubmit}
            isLoading={mutation.isPending}
          />
        </div>
      </main>

      <footer className="container mx-auto max-w-4xl px-4 py-4">
        <div className="flex items-center justify-between text-xs text-muted-foreground/60">
          <div className="flex items-center gap-1">
            <Copyright className="h-3 w-3" />
            <span>Минченко Марк</span>
          </div>
          <div>
            <span>v1.0.6 Alpha</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
