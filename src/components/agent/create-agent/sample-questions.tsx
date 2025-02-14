import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ExtraSmall, Small } from "@/components/ui/typography";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useState } from "react";

interface Question {
  id: string;
  title: string;
  content: string;
}

interface SampleQuestionsProps {
  onQuestionsChange: (questions: Question[]) => void;
}

const SampleQuestions = ({ onQuestionsChange }: SampleQuestionsProps) => {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  const handleSave = () => {
    if (title.trim() && content.trim()) {
      const newQuestion: Question = {
        id: Math.random().toString(36).substr(2, 9),
        title: title.trim(),
        content: content.trim()
      };
      const updatedQuestions = [...questions, newQuestion];
      setQuestions(updatedQuestions);
      onQuestionsChange(updatedQuestions);
      setTitle("");
      setContent("");
      setShowForm(false);
    }
  };

  const handleDelete = (id: string) => {
    const updatedQuestions = questions.filter((q) => q.id !== id);
    setQuestions(updatedQuestions);
    onQuestionsChange(updatedQuestions);
  };

  return (
    <div className="space-y-4">
      <Small className="text-gray-400">Create custom sample question as advanced prompts for your AI agent.</Small>

      <Button variant="secondary" className="flex items-center" onClick={() => setShowForm(true)} disabled={showForm}>
        <Plus className="h-4 w-4" />
        Add Sample Question
      </Button>

      {showForm && (
        <div className="border rounded-lg p-4 space-y-4 bg-white dark:bg-background">
          <div className="space-y-2">
            <label className="text-sm font-medium">Question Title</label>
            <Input placeholder="Question" value={title} onChange={(e) => setTitle(e.target.value)} className="bg-transparent" />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Question ({content.length}/1000)</label>
            <Textarea
              placeholder="Write your question sample"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full min-h-[100px] p-2 rounded-md border border-input bg-transparent "
              maxLength={1000}
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setShowForm(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave}>Save</Button>
          </div>
        </div>
      )}

      {questions.length > 0 && (
        <div className="space-y-2">
          {questions.map((question) => (
            <div key={question.id} className="flex items-start justify-between p-4 rounded-lg border border-gray-300">
              <div className="flex gap-3 items-start flex-1 min-w-0">
                <div className="bg-gray-200 p-1 rounded-full flex items-center justify-center flex-shrink-0">
                  <Minus className="w-3 h-3 -rotate-[60deg]" />
                </div>

                <div className="space-y-1 min-w-0">
                  <Small className="font-medium break-words">{question.title}</Small>
                  <ExtraSmall className="text-gray-500 break-words">{question.content}</ExtraSmall>
                </div>
              </div>
              <Button
                size="icon"
                variant="ghost"
                onClick={() => handleDelete(question.id)}
                className="h-7 text-red-600 hover:text-red-600 flex-shrink-0"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SampleQuestions;
