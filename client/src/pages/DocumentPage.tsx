import React, { useRef } from "react";
import { useParams, Link } from "wouter";
import { useDocument } from "@/hooks/use-documents";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
// @ts-ignore
import html2pdf from "html2pdf.js";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Download, FileDown, ArrowLeft, Calendar, FileText } from "lucide-react";
import { format } from "date-fns";

export default function DocumentPage() {
  const { id } = useParams();
  const documentId = id ? parseInt(id) : undefined;
  const { data: doc, isLoading, error } = useDocument(documentId);
  const contentRef = useRef<HTMLDivElement>(null);

  const handleDownloadMD = () => {
    if (!doc) return;
    const blob = new Blob([doc.content], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ScholarMind_${doc.topic.substring(0, 20).replace(/\s+/g, '_')}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleDownloadPDF = () => {
    if (!contentRef.current || !doc) return;
    const element = contentRef.current;
    
    // Create a wrapper for printing to ensure good styles
    const printWrapper = document.createElement('div');
    printWrapper.innerHTML = `
      <div style="font-family: 'Merriweather', serif; color: #111; max-width: 800px; margin: 0 auto; padding: 40px;">
        <h1 style="font-size: 28px; margin-bottom: 10px; border-bottom: 2px solid #eaeaea; padding-bottom: 20px;">${doc.topic}</h1>
        <div style="font-family: 'Inter', sans-serif; font-size: 12px; color: #666; margin-bottom: 40px; display: flex; gap: 15px;">
          <span><strong>Format:</strong> ${doc.format}</span>
          <span><strong>Style:</strong> ${doc.style}</span>
          <span><strong>Date:</strong> ${doc.createdAt ? format(new Date(doc.createdAt), 'MMMM d, yyyy') : ''}</span>
        </div>
        <div style="line-height: 1.8; font-size: 14px;">
          ${element.innerHTML}
        </div>
      </div>
    `;

    const opt = {
      margin:       [15, 15, 15, 15],
      filename:     `ScholarMind_${doc.topic.substring(0, 20).replace(/\s+/g, '_')}.pdf`,
      image:        { type: 'jpeg', quality: 0.98 },
      html2canvas:  { scale: 2, useCORS: true },
      jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };
    
    html2pdf().set(opt).from(printWrapper).save();
  };

  if (isLoading) {
    return (
      <div className="max-w-5xl mx-auto w-full p-8 lg:p-12 space-y-8">
        <Skeleton className="w-24 h-10 rounded-lg" />
        <Card className="p-8 space-y-6">
          <Skeleton className="w-3/4 h-12 rounded-lg" />
          <div className="flex gap-4">
            <Skeleton className="w-24 h-6 rounded-full" />
            <Skeleton className="w-24 h-6 rounded-full" />
            <Skeleton className="w-24 h-6 rounded-full" />
          </div>
          <div className="space-y-4 pt-8 border-t">
            {Array.from({ length: 15 }).map((_, i) => (
              <Skeleton key={i} className={`h-4 rounded ${i % 3 === 0 ? 'w-full' : i % 2 === 0 ? 'w-5/6' : 'w-4/5'}`} />
            ))}
          </div>
        </Card>
      </div>
    );
  }

  if (error || !doc) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 text-center animate-in fade-in zoom-in-95">
        <FileText className="w-16 h-16 text-muted-foreground/30 mb-6" />
        <h2 className="text-2xl font-bold font-serif mb-2 text-foreground">Document not found</h2>
        <p className="text-muted-foreground mb-8 max-w-md">The research document you are looking for does not exist or has been removed.</p>
        <Link href="/">
          <Button className="rounded-xl px-8 shadow-md">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Home
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto w-full p-8 lg:p-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* Top action bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <Link href="/">
          <Button variant="ghost" className="hover:bg-background/80 transition-colors">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Generate New
          </Button>
        </Link>
        <div className="flex items-center gap-3">
          <Button 
            variant="outline" 
            className="bg-background/50 hover:bg-background border-border/60 shadow-sm transition-all hover:shadow-md"
            onClick={handleDownloadMD}
          >
            <FileDown className="w-4 h-4 mr-2 text-primary" />
            Export MD
          </Button>
          <Button 
            className="bg-primary hover:bg-primary/90 text-white shadow-md shadow-primary/20 transition-all hover:shadow-lg hover:-translate-y-0.5"
            onClick={handleDownloadPDF}
          >
            <Download className="w-4 h-4 mr-2" />
            Save PDF
          </Button>
        </div>
      </div>

      <Card className="glass-panel overflow-hidden border-border/60 shadow-xl shadow-black/5">
        
        {/* Document Header */}
        <div className="bg-muted/30 border-b border-border/40 p-8 md:px-12 md:py-10">
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4 font-medium">
            <Calendar className="w-4 h-4" />
            {doc.createdAt ? format(new Date(doc.createdAt), 'MMMM d, yyyy') : 'Unknown date'}
          </div>
          
          <h1 className="text-3xl md:text-5xl font-serif font-bold text-foreground leading-tight mb-8">
            {doc.topic}
          </h1>
          
          <div className="flex flex-wrap gap-3">
            <Badge variant="secondary" className="px-4 py-1.5 text-sm bg-background border border-border shadow-sm font-medium">
              <span className="opacity-60 mr-2 uppercase tracking-wider text-[10px]">Format</span>
              {doc.format}
            </Badge>
            <Badge variant="secondary" className="px-4 py-1.5 text-sm bg-background border border-border shadow-sm font-medium">
              <span className="opacity-60 mr-2 uppercase tracking-wider text-[10px]">Style</span>
              {doc.style}
            </Badge>
            <Badge variant="secondary" className="px-4 py-1.5 text-sm bg-background border border-border shadow-sm font-medium">
              <span className="opacity-60 mr-2 uppercase tracking-wider text-[10px]">Length</span>
              {doc.length}
            </Badge>
          </div>
        </div>

        {/* Markdown Content */}
        <div className="p-8 md:p-12 bg-card">
          <article 
            ref={contentRef}
            className="prose prose-academic prose-lg max-w-none"
          >
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {doc.content}
            </ReactMarkdown>
          </article>
        </div>
        
      </Card>
    </div>
  );
}
