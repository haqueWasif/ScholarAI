import React from "react";
import { Link, useLocation } from "wouter";
import { useDocuments } from "@/hooks/use-documents";
import { ScholarBot } from "@/components/chat/ScholarBot";
import { FileText, PlusCircle, BookOpen, Loader2 } from "lucide-react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";

export function Sidebar() {
  const [location] = useLocation();
  const { data: documents, isLoading } = useDocuments();
  
  // Extract document ID from path like /doc/123
  const match = location.match(/\/doc\/(\d+)/);
  const activeDocumentId = match ? parseInt(match[1]) : undefined;

  return (
    <aside className="w-80 flex-shrink-0 flex flex-col h-screen bg-sidebar-background text-sidebar-foreground border-r border-sidebar-border shadow-2xl">
      {/* Brand Header */}
      <div className="p-6 pb-4">
        <Link href="/" className="flex items-center gap-3 cursor-pointer group hover:opacity-90 transition-opacity">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sidebar-primary to-indigo-600 flex items-center justify-center shadow-lg shadow-sidebar-primary/20 group-hover:scale-105 transition-transform duration-300">
            <BookOpen className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold font-serif tracking-tight text-white">ScholarMind</h1>
            <p className="text-xs text-sidebar-foreground/60 font-medium tracking-wide uppercase">AI Research Agent</p>
          </div>
        </Link>
      </div>

      <div className="px-4 pb-2">
        <Link href="/">
          <Button 
            className="w-full justify-start gap-2 bg-sidebar-accent hover:bg-sidebar-accent/80 text-sidebar-foreground border border-sidebar-border shadow-sm" 
            variant="outline"
          >
            <PlusCircle className="w-4 h-4 text-sidebar-primary" />
            New Research
          </Button>
        </Link>
      </div>

      {/* History List */}
      <div className="flex-1 flex flex-col overflow-hidden min-h-0">
        <div className="px-6 py-2 text-xs font-semibold text-sidebar-foreground/50 uppercase tracking-wider">
          Recent Documents
        </div>
        <ScrollArea className="flex-1 px-3">
          {isLoading ? (
            <div className="flex justify-center p-4">
              <Loader2 className="w-5 h-5 animate-spin text-sidebar-primary" />
            </div>
          ) : documents?.length === 0 ? (
            <div className="px-4 py-8 text-center text-sm text-sidebar-foreground/50">
              No documents generated yet.
            </div>
          ) : (
            <div className="space-y-1 pb-4">
              {documents?.map((doc) => (
                <Link key={doc.id} href={`/doc/${doc.id}`}>
                  <div className={`
                    flex items-start gap-3 p-3 rounded-lg cursor-pointer transition-all duration-200
                    ${activeDocumentId === doc.id 
                      ? 'bg-sidebar-primary/10 border border-sidebar-primary/30 text-white' 
                      : 'hover:bg-sidebar-accent/50 text-sidebar-foreground/80 hover:text-white border border-transparent'
                    }
                  `}>
                    <FileText className={`w-4 h-4 mt-0.5 shrink-0 ${activeDocumentId === doc.id ? 'text-sidebar-primary' : 'text-sidebar-foreground/40'}`} />
                    <div className="overflow-hidden">
                      <h4 className="text-sm font-medium truncate leading-tight">{doc.topic}</h4>
                      <div className="flex items-center gap-2 mt-1.5 text-xs opacity-60">
                        <span className="truncate">{doc.format}</span>
                        <span className="w-1 h-1 rounded-full bg-sidebar-foreground/30 shrink-0"></span>
                        <span className="shrink-0">{doc.createdAt ? format(new Date(doc.createdAt), 'MMM d') : ''}</span>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </ScrollArea>
      </div>

      {/* Chat Area (Docked Bottom 40%) */}
      <div className="h-[40%] min-h-[300px] flex flex-col shrink-0">
        <ScholarBot documentId={activeDocumentId} />
      </div>
    </aside>
  );
}
