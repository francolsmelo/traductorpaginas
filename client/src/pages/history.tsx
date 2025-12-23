import { Navbar } from "@/components/Navbar";
import { useHistory } from "@/hooks/use-translation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";
import { ArrowRight, Calendar, Globe, ExternalLink } from "lucide-react";
import { format } from "date-fns";
import { useAuth } from "@/hooks/use-auth";
import { useEffect } from "react";

export default function HistoryPage() {
  const { data: history, isLoading } = useHistory();
  const { isAuthenticated, isLoading: authLoading } = useAuth();

  // Redirect if not authenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      window.location.href = "/api/login";
    }
  }, [authLoading, isAuthenticated]);

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="container py-10 px-4 md:px-6">
          <div className="space-y-4 max-w-4xl mx-auto">
            <Skeleton className="h-10 w-48" />
            <div className="grid gap-4">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-32 w-full rounded-xl" />
              ))}
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background font-sans">
      <Navbar />
      
      <main className="container py-12 px-4 md:px-6">
        <div className="max-w-4xl mx-auto space-y-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-display font-bold text-foreground">Translation History</h1>
              <p className="text-muted-foreground mt-2">Access your previously translated pages.</p>
            </div>
            <Link href="/">
              <Button variant="outline">New Translation</Button>
            </Link>
          </div>

          {!history || history.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="flex flex-col items-center justify-center py-16 text-center">
                <div className="rounded-full bg-muted p-4 mb-4">
                  <Globe className="h-8 w-8 text-muted-foreground" />
                </div>
                <h3 className="text-xl font-medium">No translations yet</h3>
                <p className="text-muted-foreground mt-2 max-w-sm">
                  Start translating web pages to see your history here.
                </p>
                <Link href="/">
                  <Button className="mt-6">Start Translating</Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {history.map((item) => (
                <Card key={item.id} className="group overflow-hidden transition-all hover:shadow-md hover:border-primary/30">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-1">
                        <CardTitle className="text-lg font-medium line-clamp-1 group-hover:text-primary transition-colors">
                          {item.translatedTitle || "Untitled Page"}
                        </CardTitle>
                        <CardDescription className="flex items-center gap-2 text-sm">
                          <ExternalLink className="h-3 w-3" />
                          <span className="truncate max-w-[300px]">{item.originalUrl}</span>
                        </CardDescription>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 border-transparent bg-secondary text-secondary-foreground">
                          {item.originalLanguage || "?"} → {item.targetLanguage}
                        </span>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between pt-2 border-t mt-2">
                      <div className="flex items-center text-xs text-muted-foreground">
                        <Calendar className="mr-1 h-3 w-3" />
                        {item.createdAt && format(new Date(item.createdAt), "MMM d, yyyy")}
                      </div>
                      <Link href={`/?url=${encodeURIComponent(item.originalUrl)}&target=${item.targetLanguage}`}>
                        <Button variant="ghost" size="sm" className="gap-1 text-primary hover:text-primary hover:bg-primary/10">
                          Translate Again <ArrowRight className="h-3 w-3" />
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
