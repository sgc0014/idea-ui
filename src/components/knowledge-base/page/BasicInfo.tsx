import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { H3 } from "@/components/ui/typography";
import { useCreateKnowledgeBase, useGetKnowledgeBase, useUpdateKnowledgeBase } from "@/hooks/data-fetching/useKnowledgebase";
import { toast } from "@/hooks/use-toast";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";

interface BasicInfoProps {
  name: string;
  onNameChange: (name: string) => void;
}

export const BasicInfo = ({ name, onNameChange }: BasicInfoProps) => {
  const router = useRouter();
  const isCreateKnowledgebase = router.query.knowledge_base === "new";

  const { data: knowledgebaseData, isLoading } = useGetKnowledgeBase(router.query.knowledge_base as string);
  const knowledgebase = knowledgebaseData?.data;
  const { mutateAsync: updateKnowledgeBase, isPending: isUpdating } = useUpdateKnowledgeBase();
  const { mutateAsync: createKnowledgeBase, isPending: isCreating } = useCreateKnowledgeBase();

  const [description, setDescription] = useState("");
  const [initialValues, setInitialValues] = useState({ name: "", description: "" });
  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    if (knowledgebase) {
      const values = {
        name: knowledgebase.name,
        description: knowledgebase.description
      };
      onNameChange(values.name);
      setDescription(values.description);
      setInitialValues(values);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [knowledgebase]);

  useEffect(() => {
    setHasChanges(name !== initialValues.name || description !== initialValues.description);
  }, [name, description, initialValues]);

  const handleSave = async () => {
    if (!router.query.knowledge_base) return;

    try {
      if (isCreateKnowledgebase) {
        const response = await createKnowledgeBase({ name, description });
        router.push(`/dashboard/knowledge-base/${response.data.id}`).then(() => {
          toast({
            title: "Knowledge Base basic info saved"
          });
        });
      } else {
        await updateKnowledgeBase({
          id: router.query.knowledge_base as string,
          data: { name, description }
        });
        setInitialValues({ name, description });
        toast({
          title: "Knowledge Base basic info saved"
        });
        setHasChanges(false);
      }
    } catch (error) {
      console.error("Failed to save knowledge base:", error);
    }
  };

  const isLoadingBasicInfo = isCreating || isUpdating;

  if (isLoading) {
    return <SkeletonBasicInfo />;
  }

  return (
    <section className="border rounded-lg p-6 space-y-6 w-full bg-background-second">
      <H3>Basic Info</H3>
      <div className="space-y-2">
        <Label>Name</Label>
        <Input
          id="name"
          value={name}
          onChange={(e) => onNameChange(e.target.value)}
          placeholder="Knowledge Base Name"
          className="max-w-md bg-transparent"
        />
      </div>

      <div className="space-y-2">
        <Label>Knowledge Base Description</Label>
        <Textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Type your description here"
          className="min-h-[100px]"
        />
      </div>

      <div className="flex justify-end mt-6">
        <Button onClick={handleSave} disabled={!hasChanges || isLoadingBasicInfo} isLoading={isLoadingBasicInfo}>
          Save Changes
        </Button>
      </div>
    </section>
  );
};

const SkeletonBasicInfo = () => {
  return (
    <section className="border rounded-lg p-6 space-y-6 w-full bg-background-second">
      <Skeleton className="h-6 w-24" />
      <div className="space-y-2">
        <Skeleton className="h-4 w-12" />
        <Skeleton className="h-11 w-full max-w-md" />
      </div>
      <div className="space-y-2">
        <Skeleton className="h-4 w-48" />
        <Skeleton className="h-[120px] w-full" />
      </div>
      <div className="flex justify-end mt-6">
        <Skeleton className="h-9 w-28" />
      </div>
    </section>
  );
};
