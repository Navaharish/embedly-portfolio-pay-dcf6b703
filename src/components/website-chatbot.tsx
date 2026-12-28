import * as Dialog from "@radix-ui/react-dialog";
import { Link, useLocation } from "@tanstack/react-router";
import { MessageCircle, Send, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { answerFor, type ChatAnswer } from "@/lib/chatbot";

type Message = ChatAnswer & { id: number; from: "assistant" | "visitor" };

const SUGGESTIONS = ["Plans & prices", "Course start date", "Locations", "Is the kit optional?"];

export function WebsiteChatbot() {
  const pathname = useLocation({ select: (location) => location.pathname });
  const [registrationVisible, setRegistrationVisible] = useState(false);
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 0,
      from: "assistant",
      text: "Hi! Ask me about Embeddly’s plans, prices, dates, locations, kit or enrolment.",
    },
  ]);
  const nextId = useRef(1);
  const logEnd = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setRegistrationVisible(false);
    const registration = document.getElementById("home-registration");
    if (!registration) return;
    const observer = new IntersectionObserver(([entry]) => {
      setRegistrationVisible(entry?.isIntersecting ?? false);
    });
    observer.observe(registration);
    return () => observer.disconnect();
  }, [pathname]);

  useEffect(() => {
    if (open) logEnd.current?.scrollIntoView({ block: "nearest" });
  }, [messages, open]);

  function ask(value: string) {
    const clean = value.trim();
    if (!clean) return;
    const visitorId = nextId.current++;
    const answerId = nextId.current++;
    const answer = answerFor(clean);
    setMessages((current) => [
      ...current,
      { id: visitorId, from: "visitor", text: clean },
      { id: answerId, from: "assistant", ...answer },
    ]);
    setQuestion("");
  }

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <Button className={`fixed bottom-6 left-5 z-40 h-12 rounded-full px-5 ${registrationVisible ? "hidden" : ""}`} aria-label="Ask Embeddly a question">
          <MessageCircle className="h-5 w-5" />
          Ask us
        </Button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[70] bg-foreground/20" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed bottom-5 left-5 z-[71] flex h-[min(620px,calc(100svh-40px))] w-[calc(100vw-40px)] max-w-sm flex-col overflow-hidden rounded-lg border border-border bg-card text-card-foreground"
        >
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <div>
              <Dialog.Title className="text-lg font-semibold">Ask Embeddly</Dialog.Title>
              <Dialog.Description className="mt-0.5 text-xs text-muted-foreground">
                Quick answers about the training program
              </Dialog.Description>
            </div>
            <Dialog.Close asChild>
              <Button variant="ghost" size="icon" aria-label="Close chat">
                <X className="h-5 w-5" />
              </Button>
            </Dialog.Close>
          </div>

          <div className="flex-1 overflow-y-auto px-4 py-5" role="log" aria-live="polite" aria-label="Chat messages">
            <div className="space-y-4">
              {messages.map((message) => (
                <div key={message.id} className={`flex ${message.from === "visitor" ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[88%] rounded-lg px-4 py-3 text-sm leading-relaxed ${message.from === "visitor" ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"}`}>
                    <p>{message.text}</p>
                    {message.action ? (
                      <Button asChild variant="link" className="mt-1 h-auto p-0 text-current underline underline-offset-4">
                        <Link to={message.action.to} onClick={() => setOpen(false)}>{message.action.label} →</Link>
                      </Button>
                    ) : null}
                  </div>
                </div>
              ))}
              <div ref={logEnd} />
            </div>
          </div>

          <div className="border-t border-border p-4">
            <div className="mb-3 flex flex-wrap gap-2" aria-label="Suggested questions">
              {SUGGESTIONS.map((suggestion) => (
                <Button key={suggestion} type="button" variant="outline" size="sm" className="h-auto min-h-8 whitespace-normal px-3 py-1.5 text-xs" onClick={() => ask(suggestion)}>
                  {suggestion}
                </Button>
              ))}
            </div>
            <form
              className="flex gap-2"
              onSubmit={(event) => {
                event.preventDefault();
                ask(question);
              }}
            >
              <label htmlFor="chatbot-question" className="sr-only">Your question</label>
              <Input
                id="chatbot-question"
                value={question}
                onChange={(event) => setQuestion(event.target.value)}
                placeholder="Type your question…"
                maxLength={300}
                autoComplete="off"
              />
              <Button type="submit" size="icon" disabled={!question.trim()} aria-label="Send question">
                <Send className="h-4 w-4" />
              </Button>
            </form>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
