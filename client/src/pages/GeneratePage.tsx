import React from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useGenerateDocument } from "@/hooks/use-documents";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Sparkles, Wand2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const FORMATS = ['Research Paper', 'Essay', 'Technical Report', 'Literature Review', 'Case Study', 'White Paper'];
const STYLES = ['Academic', 'Professional', 'Conversational', 'Technical', 'Persuasive', 'Analytical', 'Descriptive'];
const LENGTHS = ['Short (500 words)', 'Medium (1000 words)', 'Long (2000 words)', 'Very Long (3000+ words)'];

const formSchema = z.object({
  format: z.string().min(1, "Please select a format"),
  style: z.string().min(1, "Please select a style"),
  length: z.string().min(1, "Please select a length"),
  topic: z.string().min(10, "Please provide a more detailed topic (min 10 characters)"),
});

type FormValues = z.infer<typeof formSchema>;

export default function GeneratePage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const generateMutation = useGenerateDocument();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      format: FORMATS[0],
      style: STYLES[0],
      length: LENGTHS[1],
      topic: "",
    },
  });

  const onSubmit = async (values: FormValues) => {
    try {
      const result = await generateMutation.mutateAsync(values);
      toast({
        title: "Research complete",
        description: "Your document has been successfully generated.",
      });
      setLocation(`/doc/${result.id}`);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Generation failed",
        description: error instanceof Error ? error.message : "An unknown error occurred",
      });
    }
  };

  return (
    <div className="max-w-4xl mx-auto w-full p-8 lg:p-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="mb-10 text-center">
        <div className="inline-flex items-center justify-center p-3 bg-primary/10 rounded-2xl mb-4 text-primary">
          <Sparkles className="w-8 h-8" />
        </div>
        <h1 className="text-4xl md:text-5xl font-serif font-bold text-foreground tracking-tight mb-4">
          Craft High-Quality Research
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Specify your requirements below and our dual-agent system will engineer the perfect prompt and generate publication-ready content.
        </p>
      </div>

      <Card className="glass-panel overflow-hidden border-border/60">
        <div className="h-2 w-full bg-gradient-to-r from-primary/80 via-indigo-500 to-accent" />
        <div className="p-8 md:p-10">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <FormField
                  control={form.control}
                  name="format"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-semibold text-foreground/80">Paper Format</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="h-12 bg-background/50 border-border/60 focus:ring-primary/20 transition-all hover:bg-background">
                            <SelectValue placeholder="Select format" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {FORMATS.map(f => <SelectItem key={f} value={f}>{f}</SelectItem>)}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="style"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-semibold text-foreground/80">Writing Style</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="h-12 bg-background/50 border-border/60 focus:ring-primary/20 transition-all hover:bg-background">
                            <SelectValue placeholder="Select style" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {STYLES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="length"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-semibold text-foreground/80">Target Length</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="h-12 bg-background/50 border-border/60 focus:ring-primary/20 transition-all hover:bg-background">
                            <SelectValue placeholder="Select length" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {LENGTHS.map(l => <SelectItem key={l} value={l}>{l}</SelectItem>)}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="topic"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-semibold text-foreground/80">Research Focus & Key Points</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Detail the specific topics, arguments, and perspectives you want covered..."
                        className="min-h-[160px] resize-y bg-background/50 border-border/60 focus:ring-primary/20 p-4 text-base transition-all hover:bg-background"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="pt-4">
                <Button 
                  type="submit" 
                  disabled={generateMutation.isPending}
                  className="w-full h-14 text-lg font-semibold bg-gradient-to-r from-primary to-indigo-600 hover:from-primary/90 hover:to-indigo-600/90 text-white shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 transition-all hover:-translate-y-0.5 active:translate-y-0 rounded-xl"
                >
                  {generateMutation.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      Synthesizing Research...
                    </>
                  ) : (
                    <>
                      <Wand2 className="mr-2 h-5 w-5" />
                      Generate with ScholarAI
                    </>
                  )}
                </Button>
              </div>
            </form>
          </Form>
        </div>
      </Card>
      
      {generateMutation.isPending && (
        <div className="mt-8 flex flex-col items-center justify-center animate-in fade-in duration-500">
          <div className="w-16 h-16 relative">
            <div className="absolute inset-0 border-4 border-primary/20 rounded-full"></div>
            <div className="absolute inset-0 border-4 border-primary rounded-full border-t-transparent animate-spin"></div>
          </div>
          <p className="mt-4 text-primary font-medium tracking-wide">ScholarMind is compiling your findings...</p>
          <p className="text-sm text-muted-foreground mt-1">This usually takes 10-30 seconds</p>
        </div>
      )}
    </div>
  );
}
