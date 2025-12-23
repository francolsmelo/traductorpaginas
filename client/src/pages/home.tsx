import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card } from "@/components/ui/card";
import { useTranslate } from "@/hooks/use-translation";
import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { ArrowRight, Globe, Loader2, Search } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import parse from "html-react-parser";

export default function Home() {
  const [url, setUrl] = useState("");
  const [targetLang, setTargetLang] = useState<"es" | "en">("es");
  const [result, setResult] = useState<{ html: string; title: string } | null>(null);
  const { mutate: translate, isPending, error } = useTranslate();
  const [_location, setLocation] = useLocation();

  // Handle query params for quick translation from History page
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const urlParam = params.get("url");
    const targetParam = params.get("target");
    
    if (urlParam) setUrl(urlParam);
    if (targetParam === "es" || targetParam === "en") setTargetLang(targetParam);
  }, []);

  const handleTranslate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!url) return;

    translate(
      { url, targetLanguage: targetLang },
      {
        onSuccess: (data) => {
          setResult({ html: data.translatedHtml, title: data.title });
        },
      }
    );
  };

  return (
    <div className="min-h-screen bg-background font-sans flex flex-col">
      <Navbar />

      <main className="flex-1">
        {/* Hero / Input Section */}
        <section className="relative overflow-hidden bg-gradient-to-b from-background to-muted/30 pt-16 pb-20">
          <div className="container px-4 md:px-6 relative z-10">
            <div className="mx-auto max-w-3xl text-center space-y-4 mb-10">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
              >
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-display font-bold tracking-tight text-foreground">
                  Understand the web, <br />
                  <span className="text-gradient">in your language.</span>
                </h1>
                <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
                  Instantly translate Chinese, Korean, and Hindi webpages into fluent Spanish or English. 
                  Preserving context and meaning.
                </p>
              </motion.div>
            </div>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="mx-auto max-w-2xl"
            >
              <Card className="p-2 shadow-xl shadow-primary/5 border-primary/10 bg-white/80 backdrop-blur-sm">
                <form onSubmit={handleTranslate} className="flex flex-col sm:flex-row gap-2">
                  <div className="relative flex-1">
                    <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                      <Globe className="h-4 w-4" />
                    </div>
                    <Input
                      type="url"
                      placeholder="Paste website URL (e.g., http://www.lylogistics.com...)"
                      className="pl-9 h-12 text-base bg-transparent border-transparent focus-visible:ring-0 focus-visible:ring-offset-0 placeholder:text-muted-foreground/50"
                      value={url}
                      onChange={(e) => setUrl(e.target.value)}
                      required
                    />
                  </div>
                  
                  <div className="flex gap-2">
                    <Select 
                      value={targetLang} 
                      onValueChange={(v) => setTargetLang(v as "es" | "en")}
                    >
                      <SelectTrigger className="w-[110px] h-12 bg-muted/50 border-0 focus:ring-0 font-medium">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="es">🇪🇸 Spanish</SelectItem>
                        <SelectItem value="en">🇺🇸 English</SelectItem>
                      </SelectContent>
                    </Select>

                    <Button 
                      size="lg" 
                      type="submit" 
                      disabled={isPending}
                      className="h-12 px-6 font-semibold shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-all"
                    >
                      {isPending ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Processing
                        </>
                      ) : (
                        <>
                          Translate
                          <ArrowRight className="ml-2 h-4 w-4" />
                        </>
                      )}
                    </Button>
                  </div>
                </form>
              </Card>
            </motion.div>
          </div>
          
          {/* Decorative background elements */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full overflow-hidden -z-10 pointer-events-none">
            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-primary/5 blur-[100px]" />
            <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-accent/5 blur-[100px]" />
          </div>
        </section>

        {/* Results Section */}
        <AnimatePresence>
          {result && (
            <motion.section 
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="container px-4 md:px-6 pb-20 -mt-10 relative z-20"
            >
              <div className="bg-card rounded-2xl shadow-2xl border overflow-hidden min-h-[500px] flex flex-col">
                <div className="border-b bg-muted/30 p-4 flex items-center justify-between">
                  <h2 className="font-semibold text-lg truncate max-w-[80%] flex items-center gap-2">
                    <Globe className="h-4 w-4 text-primary" />
                    {result.title || "Translated Page"}
                  </h2>
                  <div className="text-xs text-muted-foreground font-mono bg-muted px-2 py-1 rounded">
                    Translated to {targetLang === 'es' ? 'Spanish' : 'English'}
                  </div>
                </div>
                
                <div className="flex-1 p-6 md:p-10 bg-white">
                  {/* 
                    We render the translated HTML. 
                    Note: In a real production app, we would use a more robust sanitization 
                    or an iframe to prevent CSS bleeding. For this MVP, we rely on the backend 
                    to return clean HTML or use a container with specific styles.
                  */}
                  <div className="prose prose-slate max-w-none font-serif leading-relaxed translated-content">
                    {parse(result.html)}
                  </div>
                </div>
              </div>
            </motion.section>
          )}
        </AnimatePresence>

        {/* Empty State / Feature Grid (only show if no result) */}
        {!result && (
          <section className="container px-4 md:px-6 py-20">
            <div className="grid md:grid-cols-3 gap-8">
              {[
                {
                  title: "Accurate Translation",
                  desc: "Powered by advanced AI models to understand context and nuance in Asian languages.",
                  icon: "🎯"
                },
                {
                  title: "Format Preservation",
                  desc: "We keep the original layout and structure so you can read naturally.",
                  icon: "✨"
                },
                {
                  title: "History & Storage",
                  desc: "Log in to save your translations and access them anytime from any device.",
                  icon: "💾"
                }
              ].map((feature, i) => (
                <div key={i} className="bg-card rounded-xl p-6 border shadow-sm hover:shadow-md transition-shadow">
                  <div className="text-4xl mb-4">{feature.icon}</div>
                  <h3 className="font-display font-bold text-xl mb-2">{feature.title}</h3>
                  <p className="text-muted-foreground">{feature.desc}</p>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>

      <footer className="border-t py-8 mt-auto bg-muted/20">
        <div className="container px-4 text-center text-sm text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} Traductorpáginas. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
