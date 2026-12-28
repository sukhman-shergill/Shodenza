"use client";

import { PageTransition } from "@/components/layout/PageTransition";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    ArrowUp,
    Bot,
    Camera,
    Copy,
    FlaskConical,
    ImageIcon,
    Leaf,
    Loader2,
    MapPin,
    Route,
    Shield,
    Sparkles,
    User,
    X,
    Zap,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

// ─── Custom Chat Hook ───
function useShodenzaChat() {
  const [messages, setMessages] = useState<any[]>([]);
  const [status, setStatus] = useState<"idle" | "submitted" | "streaming">("idle");
  const [error, setError] = useState<Error | null>(null);

  const sendMessage = async ({ text }: { text: string }) => {
    try {
      setStatus("submitted");
      setError(null);

      const userMessage = {
        id: Date.now().toString(),
        role: "user",
        content: text,
        createdAt: new Date()
      };

      setMessages(prev => [...prev, userMessage]);

      const reqBody = {
         messages: [...messages, userMessage]
      };

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(reqBody)
      });

      if (!res.ok) throw new Error("Failed to send message");

      const responseText = await res.text();
      let content = responseText;
      try {
        // Unquote the raw string our API sends back
        const parsed = JSON.parse(responseText);
        content = typeof parsed === 'string' ? parsed : parsed.text || responseText;
      } catch (e) {
        // Just use text if not JSON
      }

      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content,
        createdAt: new Date()
      }]);

      setStatus("idle");
    } catch (e: any) {
      setError(e);
      setStatus("idle");
    }
  };

  return { messages, sendMessage, status, error };
}

// ─── Types ───
interface HerbAnalysisResult {
  herb: { name: string; scientificName: string; category: string };
  identification: {
    confidence: number;
    isHerb: boolean;
    rejectionReason?: string;
  };
  quality: {
    overall: number;
    color: number;
    texture: number;
    freshness: number;
    grade: string;
  };
}

interface MessageMeta {
  imageUrl?: string;
  herbAnalysis?: HerbAnalysisResult;
}

// ─── Markdown-safe renderer ───
function renderMarkdown(text: string) {
  const lines = text.split("\n");
  const elements: React.ReactNode[] = [];

  lines.forEach((line, i) => {
    const key = `line-${i}`;

    // Bold: **text**
    const parts = line.split(/(\*\*[^*]+\*\*)/g);
    const rendered = parts.map((part, j) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return (
          <strong key={j} className="font-bold text-foreground">
            {part.slice(2, -2)}
          </strong>
        );
      }
      // Links: [text](url)
      const linkParts = part.split(/(\[[^\]]+\]\([^)]+\))/g);
      return linkParts.map((lp, k) => {
        const linkMatch = lp.match(/\[([^\]]+)\]\(([^)]+)\)/);
        if (linkMatch) {
          return (
            <a
              key={`${j}-${k}`}
              href={linkMatch[2]}
              className="text-primary underline underline-offset-2 hover:text-primary/80"
              target={linkMatch[2].startsWith("http") ? "_blank" : undefined}
              rel={
                linkMatch[2].startsWith("http")
                  ? "noopener noreferrer"
                  : undefined
              }
            >
              {linkMatch[1]}
            </a>
          );
        }
        return <span key={`${j}-${k}`}>{lp}</span>;
      });
    });

    // Bullet points
    if (line.startsWith("• ") || line.startsWith("- ")) {
      const bulletText = line.replace(/^[•\-]\s*/, "");
      const bulletParts = bulletText.split(/(\*\*[^*]+\*\*)/g);
      const bulletRendered = bulletParts.map((part, j) => {
        if (part.startsWith("**") && part.endsWith("**")) {
          return (
            <strong key={j} className="font-bold text-foreground">
              {part.slice(2, -2)}
            </strong>
          );
        }
        return <span key={j}>{part}</span>;
      });
      elements.push(
        <div key={key} className="flex gap-2 pl-2">
          <span className="text-primary mt-0.5 shrink-0">•</span>
          <span>{bulletRendered}</span>
        </div>,
      );
    } else if (/^\d+[.️⃣)]/.test(line)) {
      elements.push(
        <div key={key} className="flex gap-2 pl-1 font-medium">
          {rendered}
        </div>,
      );
    } else if (line.trim() === "") {
      elements.push(<div key={key} className="h-2" />);
    } else {
      elements.push(<div key={key}>{rendered}</div>);
    }
  });

  return <div className="space-y-1">{elements}</div>;
}

// ─── Herb Analysis Card ───
function HerbAnalysisCard({ analysis }: { analysis: HerbAnalysisResult }) {
  const gradeColors: Record<string, string> = {
    "A+": "text-emerald-400",
    A: "text-emerald-400",
    B: "text-amber-400",
    C: "text-orange-400",
    D: "text-red-400",
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="mt-3 p-4 rounded-xl bg-white/3 dark:bg-white/2 border border-white/10 space-y-3"
    >
      <div className="flex items-center gap-2 text-sm font-bold">
        <FlaskConical size={14} className="text-emerald-400" />
        AI Quality Report
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <p className="text-[10px] text-muted-foreground uppercase tracking-wider">
            Herb
          </p>
          <p className="text-sm font-bold text-emerald-400">
            {analysis.herb.name}
          </p>
          <p className="text-[10px] text-muted-foreground italic">
            {analysis.herb.scientificName}
          </p>
        </div>
        <div>
          <p className="text-[10px] text-muted-foreground uppercase tracking-wider">
            Grade
          </p>
          <p
            className={`text-2xl font-black ${
              gradeColors[analysis.quality.grade] || "text-foreground"
            }`}
          >
            {analysis.quality.grade}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-2">
        {[
          { label: "Overall", value: analysis.quality.overall },
          { label: "Color", value: analysis.quality.color },
          { label: "Texture", value: analysis.quality.texture },
          { label: "Fresh", value: analysis.quality.freshness },
        ].map((metric) => (
          <div key={metric.label} className="text-center">
            <div className="text-[10px] text-muted-foreground">
              {metric.label}
            </div>
            <div className="text-sm font-bold">{Math.round(metric.value)}%</div>
            <div className="w-full h-1 rounded-full bg-white/10 mt-1">
              <div
                className="h-full rounded-full bg-linear-to-r from-emerald-500 to-emerald-400"
                style={{ width: `${metric.value}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
        <Shield size={10} className="text-emerald-400" />
        Confidence: {Math.round(analysis.identification.confidence * 100)}%
      </div>
    </motion.div>
  );
}

// ─── Helper: extract text from UIMessage parts ───
function getTextContent(message: {
  parts?: Array<{ type: string; text?: string }>;
  content?: string;
}): string {
  if (message.parts) {
    return message.parts
      .filter((p) => p.type === "text" && p.text)
      .map((p) => p.text!)
      .join("");
  }
  return message.content ?? "";
}

// ─── Message Bubble ───
function MessageBubble({
  message,
  meta,
}: {
  message: {
    id: string;
    role: string;
    parts?: Array<{ type: string; text?: string }>;
    content?: string;
    createdAt?: Date;
  };
  meta?: MessageMeta;
}) {
  const isUser = message.role === "user";
  const [copied, setCopied] = useState(false);

  const rawContent = getTextContent(message);
  // Strip image analysis context from display for user messages
  const displayContent = isUser
    ? rawContent.replace(/\n\n\[Image Analysis:[\s\S]*?\]$/m, "").trim()
    : rawContent;

  const handleCopy = () => {
    navigator.clipboard.writeText(displayContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16, filter: "blur(6px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className={`flex gap-3 ${isUser ? "flex-row-reverse" : ""}`}
    >
      {/* Avatar */}
      <div
        className={`shrink-0 w-9 h-9 rounded-xl flex items-center justify-center text-xs font-bold shadow-lg ${
          isUser
            ? "bg-primary/10 text-primary border border-primary/20"
            : "bg-linear-to-br from-emerald-500 to-emerald-600 text-white shadow-emerald-500/20"
        }`}
      >
        {isUser ? <User size={14} /> : <Bot size={14} />}
      </div>

      {/* Message */}
      <div className={`max-w-[80%] ${isUser ? "items-end" : "items-start"}`}>
        {/* Attached image preview */}
        {meta?.imageUrl && (
          <div className="mb-2 rounded-xl overflow-hidden border border-white/10 max-w-50">
            <Image
              src={meta.imageUrl}
              alt="Uploaded herb"
              width={200}
              height={200}
              className="object-cover"
              unoptimized
            />
          </div>
        )}

        <div
          className={`rounded-2xl px-4 py-3 text-sm leading-relaxed ${
            isUser
              ? "bg-primary text-primary-foreground rounded-tr-md shadow-lg shadow-primary/20"
              : "glass-card rounded-tl-md"
          }`}
        >
          {isUser ? (
            <span>{displayContent}</span>
          ) : (
            renderMarkdown(displayContent)
          )}
        </div>

        {/* Herb Analysis Card */}
        {meta?.herbAnalysis && (
          <HerbAnalysisCard analysis={meta.herbAnalysis} />
        )}

        {/* Meta */}
        <div
          className={`flex items-center gap-2 mt-1.5 px-1 flex-wrap ${
            isUser ? "justify-end" : "justify-start"
          }`}
        >
          <span className="text-[10px] text-muted-foreground">
            {(message.createdAt
              ? new Date(message.createdAt)
              : new Date()
            ).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </span>
          {!isUser && (
            <button
              onClick={handleCopy}
              className="text-muted-foreground hover:text-foreground transition-colors p-0.5"
              title={copied ? "Copied!" : "Copy response"}
            >
              <Copy size={10} className={copied ? "text-emerald-400" : ""} />
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
}

// ─── Typing Indicator ───
function TypingIndicator({ label }: { label?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      className="flex gap-3"
    >
      <div className="w-8 h-8 rounded-xl bg-linear-to-br from-emerald-500 to-emerald-600 flex items-center justify-center">
        <Bot size={14} className="text-white" />
      </div>
      <div className="glass-card rounded-2xl rounded-tl-md px-5 py-3 flex items-center gap-2.5">
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            className="w-2 h-2 rounded-full bg-primary/50"
            animate={{ scale: [1, 1.3, 1], opacity: [0.4, 1, 0.4] }}
            transition={{
              duration: 0.8,
              repeat: Infinity,
              delay: i * 0.15,
            }}
          />
        ))}
        {label && (
          <span className="text-[10px] text-muted-foreground ml-1">
            {label}
          </span>
        )}
      </div>
    </motion.div>
  );
}

// ─── Suggestion Chips ───
const suggestions = [
  { label: "Tell me about Ashwagandha", icon: <Leaf size={12} /> },
  { label: "Track batch TA-ASH-2024-001", icon: <MapPin size={12} /> },
  { label: "Quality testing standards", icon: <FlaskConical size={12} /> },
  { label: "How does traceability work?", icon: <Route size={12} /> },
  { label: "What is Brahmi used for?", icon: <Leaf size={12} /> },
  { label: "What can you do?", icon: <Sparkles size={12} /> },
];

// ─── Chat Page ───
export default function ChatPage() {
  const { messages, sendMessage, status, error } = useShodenzaChat();

  const [input, setInput] = useState("");
  const [attachedImage, setAttachedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [analyzingImage, setAnalyzingImage] = useState(false);

  const isLoading = status === "submitted" || status === "streaming";

  // Store extra metadata (images, analysis) keyed by message content
  const messageMetaRef = useRef<Record<string, MessageMeta>>({});

  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  // Auto-resize textarea
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.style.height = "auto";
      inputRef.current.style.height = `${Math.min(
        inputRef.current.scrollHeight,
        120,
      )}px`;
    }
  }, [input]);

  // Handle image attachment
  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) return;
    if (file.size > 10 * 1024 * 1024) return; // 10MB max

    setAttachedImage(file);
    const reader = new FileReader();
    reader.onload = (ev) => setImagePreview(ev.target?.result as string);
    reader.readAsDataURL(file);
  };

  const clearAttachment = () => {
    setAttachedImage(null);
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // Analyze image via quality API
  const analyzeImage = async (
    file: File,
  ): Promise<HerbAnalysisResult | null> => {
    try {
      const formData = new FormData();
      formData.append("image", file);
      const res = await fetch("/api/analyze-quality", {
        method: "POST",
        body: formData,
      });
      if (!res.ok) return null;
      const data = await res.json();
      if (data.identification?.isHerb === false) return null;
      return data;
    } catch {
      return null;
    }
  };

  const handleSend = async (text: string) => {
    if ((!text.trim() && !attachedImage) || isLoading || analyzingImage) return;

    const hasImage = !!attachedImage;
    const messageText =
      text.trim() || (hasImage ? "Analyze this herb image" : "");
    if (!messageText) return;

    let enrichedContent = messageText;
    const meta: MessageMeta = {};

    // Handle image analysis
    if (hasImage && attachedImage) {
      setAnalyzingImage(true);
      const analysis = await analyzeImage(attachedImage);
      setAnalyzingImage(false);

      if (imagePreview) {
        meta.imageUrl = imagePreview;
      }

      if (analysis) {
        meta.herbAnalysis = analysis;
        enrichedContent += `\n\n[Image Analysis: Identified as ${
          analysis.herb.name
        } (${analysis.herb.scientificName}), Category: ${
          analysis.herb.category
        }, Quality Grade: ${
          analysis.quality.grade
        }, Overall Quality: ${Math.round(
          analysis.quality.overall,
        )}%, Color Score: ${Math.round(
          analysis.quality.color,
        )}%, Texture Score: ${Math.round(
          analysis.quality.texture,
        )}%, Freshness: ${Math.round(
          analysis.quality.freshness,
        )}%, Confidence: ${Math.round(
          analysis.identification.confidence * 100,
        )}%]`;
      } else {
        enrichedContent +=
          "\n\n[Image Analysis: Could not identify a recognizable herb in the uploaded image. The image may not contain plant material or may be too unclear.]";
      }

      clearAttachment();
    }

    // Store metadata for rendering
    if (meta.imageUrl || meta.herbAnalysis) {
      messageMetaRef.current[enrichedContent] = meta;
    }

    setInput("");
    await sendMessage({ text: enrichedContent });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend(input);
    }
  };

  // Filter to only show user/assistant messages that have content
  const displayMessages = messages.filter(
    (m) => (m.role === "user" || m.role === "assistant") && getTextContent(m),
  );

  // Show typing indicator before first token arrives
  const lastMsg = displayMessages[displayMessages.length - 1];
  const showTyping =
    analyzingImage ||
    (isLoading && !(lastMsg?.role === "assistant" && getTextContent(lastMsg)));

  const getMeta = (content: string): MessageMeta | undefined =>
    messageMetaRef.current[content];

  return (
    <PageTransition>
      <div className="min-h-screen flex flex-col max-w-4xl mx-auto px-4 pb-6 relative">
        {/* Ambient background gradient */}
        <div className="fixed inset-0 pointer-events-none z-0">
          <div className="absolute top-20 right-[20%] w-125 h-125 rounded-full bg-emerald-500/4 dark:bg-emerald-500/6 blur-[120px]" />
          <div className="absolute bottom-40 left-[10%] w-100 h-100 rounded-full bg-amber-500/3 dark:bg-amber-500/5 blur-[100px]" />
        </div>

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20, filter: "blur(10px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="text-center py-10 pt-24 sm:pt-28 md:pt-32 relative z-10"
        >
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-linear-to-br from-emerald-500 to-emerald-600 text-white mb-5 shadow-lg shadow-emerald-500/20">
            <Bot size={30} />
          </div>
          <h1 className="text-3xl font-extrabold mb-1.5 tracking-tight">
            Shodenza AI
          </h1>
          <p className="text-sm text-muted-foreground">
            Powered by Google Gemini • Vision AI • Blockchain Verified
          </p>
          <div className="flex items-center justify-center gap-2 mt-3">
            <Badge variant="outline" className="text-[10px] gap-1">
              <Sparkles size={10} />
              Generative AI
            </Badge>
            <Badge variant="outline" className="text-[10px] gap-1">
              <Camera size={10} />
              Image Analysis
            </Badge>
            <Badge variant="outline" className="text-[10px] gap-1">
              <Zap size={10} />
              Real-time
            </Badge>
          </div>
        </motion.div>

        {/* Error display */}
        {error && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mx-4 mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm text-center"
          >
            {error.message || "Something went wrong. Please try again."}
          </motion.div>
        )}

        {/* Messages Area */}
        <div
          ref={scrollRef}
          className="flex-1 overflow-y-auto space-y-5 px-2 pb-4 min-h-[50vh] max-h-[60vh]"
        >
          {displayMessages.length === 0 && !isLoading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center h-full text-center py-20"
            >
              <div className="w-16 h-16 rounded-3xl bg-primary/10 flex items-center justify-center mb-6">
                <Sparkles className="text-primary" size={28} />
              </div>
              <h2 className="text-xl font-bold mb-2">Ask Shodenza AI</h2>
              <p className="text-sm text-muted-foreground max-w-md mb-3">
                Powered by Shodenza Custom Edge AI Engine. Ask me anything — herbs, batches, quality
                standards, Ayurveda, or any topic you&apos;re curious about.
              </p>
              <p className="text-xs text-muted-foreground/60 mb-8 flex items-center gap-1.5">
                <Camera size={12} />
                Attach an image for instant herb identification & quality
                grading
              </p>

              {/* Suggestion Chips */}
              <div className="flex flex-wrap justify-center gap-2 max-w-lg">
                {suggestions.map((s) => (
                  <button
                    key={s.label}
                    onClick={() => handleSend(s.label)}
                    className="flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-medium bg-white/5 dark:bg-white/3 border border-white/10 dark:border-white/7 backdrop-blur-sm text-foreground transition-all duration-300 hover:scale-[1.03] hover:bg-white/10 dark:hover:bg-white/6 active:scale-[0.97] shadow-sm"
                  >
                    {s.icon}
                    {s.label}
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {displayMessages.map((msg) => (
            <MessageBubble
              key={msg.id}
              message={msg}
              meta={getMeta(getTextContent(msg))}
            />
          ))}

          <AnimatePresence>
            {showTyping && (
              <TypingIndicator
                label={analyzingImage ? "Analyzing image..." : "Thinking..."}
              />
            )}
          </AnimatePresence>
        </div>

        {/* Hidden file input */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleImageSelect}
        />

        {/* Input Area */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="sticky bottom-4 mt-4 z-10"
        >
          {/* Image Preview */}
          <AnimatePresence>
            {imagePreview && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="mb-2"
              >
                <div className="inline-flex items-start gap-2 p-2 rounded-xl glass-card">
                  <div className="relative w-16 h-16 rounded-lg overflow-hidden border border-white/10">
                    <Image
                      src={imagePreview}
                      alt="Attached herb image"
                      fill
                      className="object-cover"
                      unoptimized
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                      <ImageIcon size={10} />
                      {attachedImage?.name.slice(0, 20)}
                    </span>
                    <span className="text-[10px] text-emerald-400 flex items-center gap-1">
                      <FlaskConical size={10} />
                      Will analyze for herb ID + quality
                    </span>
                  </div>
                  <button
                    onClick={clearAttachment}
                    className="p-1 rounded-md hover:bg-white/10 transition-colors text-muted-foreground"
                  >
                    <X size={12} />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="glass-card rounded-2xl p-3 flex items-end gap-2 shadow-lg">
            {/* Image upload button */}
            <Button
              size="icon"
              variant="ghost"
              onClick={() => fileInputRef.current?.click()}
              disabled={isLoading || analyzingImage}
              className="shrink-0 w-9 h-9 rounded-xl text-muted-foreground hover:text-emerald-400 transition-colors"
              title="Attach herb image for analysis"
            >
              {attachedImage ? (
                <ImageIcon size={16} className="text-emerald-400" />
              ) : (
                <Camera size={16} />
              )}
            </Button>

            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={
                attachedImage
                  ? "Add a message or press send to analyze..."
                  : "Ask me anything..."
              }
              rows={1}
              className="flex-1 bg-transparent border-none outline-none resize-none text-sm px-2 py-1.5 text-foreground placeholder:text-muted-foreground max-h-30"
            />
            <Button
              size="icon"
              variant="default"
              onClick={() => handleSend(input)}
              disabled={
                (!input.trim() && !attachedImage) || isLoading || analyzingImage
              }
              className="shrink-0 w-9 h-9 rounded-xl"
            >
              {isLoading || analyzingImage ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <ArrowUp size={16} />
              )}
            </Button>
          </div>

          {/* Source indicator */}
          {displayMessages.length > 0 && (
            <div className="flex items-center justify-center gap-2 mt-2">
              <Badge
                variant="outline"
                className="text-[10px] gap-1 px-2 py-0.5"
              >
                <Sparkles size={8} />
                Shodenza AI • Custom Vision + NLP Engine
              </Badge>
            </div>
          )}
        </motion.div>
      </div>
    </PageTransition>
  );
}
