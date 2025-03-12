import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { TextareaWithGenerate } from "@/components/ui/textarea-with-generate";
import { Small } from "@/components/ui/typography";
import { useAgent } from "@/contexts/agent-context";
import { useGenerateSampleQuestion } from "@/hooks/data-fetching/useAgentMeta";
import { toast } from "@/hooks/use-toast";
import scrollStyles from "@/styles/components/ui/scrollbar.module.css";
import { MessageCircleQuestion, Plus, Trash2 } from "lucide-react";
import { useState } from "react";

const SampleQuestions = () => {
  const { agentState, setAgentState, isAgentsFetching } = useAgent();
  const [showForm, setShowForm] = useState(false);
  const [question, setQuestion] = useState("");
  const [draftQuestion, setDraftQuestion] = useState("");

  const { mutateAsync: generateQuestion, isPending: isGeneratingQuestion, cancelRequest: cancelGenerateQuestion } = useGenerateSampleQuestion();

  const handleGenerateQuestion = async () => {
    if (!agentState?.agent_name || !agentState?.agent_description || !agentState?.agent_instruction) {
      toast({
        title: "Enter agent name, description and instruction to generate sample questions",
        variant: "destructive"
      });
      return;
    }

    try {
      const response = await generateQuestion({
        agent_name: agentState.agent_name,
        agent_description: agentState.agent_description,
        agent_instruction: agentState.agent_instruction,
        current_draft_question: question,
        other_sample_questions: agentState.sample_questions || []
      });

      if (response?.data.sample_question) {
        setQuestion(response.data.sample_question);
      }
      if (response.data.current_draft_question) {
        setDraftQuestion(response.data.current_draft_question);
      }
    } catch (error) {
      if ((error as any)?.name === "AbortError") {
        console.log("Question generation cancelled");
      } else {
        console.log("Failed to generate question:", error);
      }
    }
  };

  const handleSave = () => {
    if (question.trim()) {
      const newQuestion = {
        id: `question-${agentState.sample_questions?.length || 0}`,
        question: question.trim()
      };
      const updatedQuestions = [...(agentState.sample_questions?.map((q, index) => ({ id: `question-${index}`, question: q })) || []), newQuestion];
      setAgentState({
        ...agentState,
        sample_questions: updatedQuestions.map((q) => q.question)
      });
      setQuestion("");
      setDraftQuestion("");
      setShowForm(false);
    }
  };

  const handleDelete = (id: string) => {
    const currentQuestions = agentState.sample_questions?.map((q, index) => ({ id: `question-${index}`, question: q })) || [];
    const updatedQuestions = currentQuestions.filter((q) => q.id !== id);
    setAgentState({
      ...agentState,
      sample_questions: updatedQuestions.map((q) => q.question)
    });
  };

  const questions =
    agentState.sample_questions?.map((q, index) => ({
      id: `question-${index}`,
      question: q
    })) || [];

  if (isAgentsFetching) {
    return <SampleQuestionsSkeleton />;
  }

  return (
    <div className="space-y-4">
      <Small className="text-gray-400">Create custom sample question as advanced prompts for your AI agent.</Small>

      <Button variant="secondary" className="flex items-center" onClick={() => setShowForm(true)} disabled={showForm}>
        <Plus className="h-4 w-4" />
        Add Question
      </Button>

      {showForm && (
        <div className="border rounded-lg p-4 space-y-4 bg-background-second">
          <div className="space-y-2">
            <Label>Question ({question.length}/1000)</Label>
            <TextareaWithGenerate
              placeholder="Write your question sample"
              value={question}
              onChange={(e) => {
                setQuestion(e.target.value);
                setDraftQuestion("");
              }}
              className="min-h-[100px]"
              maxLength={1000}
              onGenerateClick={handleGenerateQuestion}
              onCancelClick={cancelGenerateQuestion}
              isGenerating={isGeneratingQuestion}
              previousValue={draftQuestion}
              handleUndo={() => {
                setQuestion(draftQuestion);
                setDraftQuestion(question);
              }}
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
        <div
          className={`space-y-2 overflow-y-auto ${
            scrollStyles.scrollbarStyle
          } scrollbar-thin scrollbar-thumb-rounded-full scrollbar-thumb-gray-300 scrollbar-track-transparent pr-2 ${
            showForm ? "max-h-[calc(100vh-485px)]" : "max-h-[calc(100vh-250px)]"
          }`}
        >
          {questions.map((question) => (
            <div
              key={question.id}
              className="group flex items-center justify-between p-2 hover:bg-background-hover rounded-lg border border-gray-300"
            >
              <div className="flex gap-3 items-center flex-1 min-w-0">
                <div className="p-1 bg-background-hover rounded-full ">
                  <MessageCircleQuestion className="text-primary w-4 h-4 flex-shrink-0" />
                </div>

                <div className="space-y-1 min-w-0">
                  <Small className="break-words">{question.question}</Small>
                </div>
              </div>
              <Button
                size="icon"
                variant="ghost"
                onClick={() => handleDelete(question.id)}
                className="w-6 h-6 hover:bg-transparent flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity hover:text-error"
              >
                <Trash2 className="" />
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const SampleQuestionsSkeleton = () => {
  return (
    <div className="space-y-4">
      <Skeleton className="h-5 w-96" />

      <Skeleton className="h-10 w-52" />

      <div className="space-y-2">
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={index} className="group flex items-start justify-between p-4 rounded-lg border border-gray-300">
            <div className="flex gap-3 items-center flex-1 min-w-0">
              <Skeleton className="w-4 h-4 flex-shrink-0" />
              <div className="space-y-1 min-w-0 flex-1">
                <Skeleton className="h-4 w-3/4" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SampleQuestions;
