import { QuestionCreator } from '@/components/ai/question-creator';
import { Bot } from 'lucide-react';

export default function AiToolsPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Bot className="h-8 w-8 text-primary" />
        <div>
            <h1 className="text-3xl font-bold font-headline">AI Question Tools</h1>
            <p className="text-muted-foreground">
                Leverage AI to create and refine high-quality exam questions.
            </p>
        </div>
      </div>
      <QuestionCreator />
    </div>
  );
}
