import { del, get, post, put } from "@/lib/http-client";
import queryClient from "@/lib/query-client";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useRouter } from "next/router";
import { MainResponse } from "./types";

interface ResourceType {
  key: string;
  dark_icon_url: string;
  light_icon_url: string;
}

interface KnowledgeBaseManifest {
  resource_types: ResourceType[];
}

export const useGetKnowledgeBaseManifest = () => {
  return useQuery<MainResponse<KnowledgeBaseManifest>, Error>({
    queryKey: ["knowledgeBaseManifest"],
    queryFn: () => get("/knowledge-base/manifest"),
    staleTime: 1000 * 60 * 10 // Data remains fresh for 5 minutes
  });
};

export interface KnowledgeBase {
  id: string;
  name: string;
  description: string;
  created_by: string;
  updated_by: string;
  created_on: string;
  updated_on: string;
  is_active: boolean;
  status: string;
  resource_types: string[];
}

export interface KnowledgeBaseFile {
  id: string;
  kb_id: string;
  name: string;
  created_at: string;
  content_type: string;
  resource_types: string;
  status: string;
}

export interface PresignedUrl {
  key: string;
  file_name: string;
  presigned_url: string;
}

export interface KnowledgeBaseDetail extends KnowledgeBase {
  s3_folder_name: string;
  presigned_urls: PresignedUrl[];
  files: KnowledgeBaseFile[];
}

export const useGetKnowledgeBases = (disabled?: boolean) => {
  return useQuery<MainResponse<{ knowledge_bases: KnowledgeBase[] }>, Error>({
    queryKey: ["knowledgeBases"],
    queryFn: () => get("/knowledge-base"),
    enabled: !disabled,
  });
};

export const useGetKnowledgeBase = (id: string) => {
  return useQuery<MainResponse<KnowledgeBaseDetail>, Error>({
    queryKey: ["knowledgeBase", id],
    queryFn: () => get(`/knowledge-base/${id}`),
    enabled: !!id && id !== "new"
  });
};

interface CreateKnowledgeBaseData {
  name: string;
  description: string;
}

export const useUpdateKnowledgeBase = () => {
  return useMutation<MainResponse<KnowledgeBase>, Error, { id: string; data: CreateKnowledgeBaseData }>({
    mutationFn: ({ id, data }) => put(`/knowledge-base/${id}`, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ["knowledgeBases"] });
      queryClient.invalidateQueries({ queryKey: ["knowledgeBase", id] });
    }
  });
};

export const useCreateKnowledgeBase = () => {
  return useMutation<MainResponse<KnowledgeBase>, Error, CreateKnowledgeBaseData>({
    mutationFn: (data) => post("/knowledge-base", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["knowledgeBases"] });
    }
  });
};

export type ResourceTypeType = "markdown_text" | "file_system";

interface CreateKnowledgeBaseResourceData {
  resource_type: ResourceTypeType;
  kb_id: string;
  assets: {
    file_name: string;
    extension: string;
  }[];
}

interface CreateResourceResponse {
  resources: Array<{
    id: string;
    kb_id: string;
    name: string;
    created_at: string;
    content_type: string;
    resource_type: string;
    status: string;
  }>;
}

export const useCreateKnowledgeBaseResource = (kbId: string) => {
  return useMutation<MainResponse<CreateResourceResponse>, Error, CreateKnowledgeBaseResourceData>({
    mutationFn: (data) => post(`/knowledge-base/${kbId}/resources`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["knowledgeBase", kbId] });
    }
  });
};

export const useDeleteKnowledgeBaseResource = () => {
  const router = useRouter();
  const kbId = router.query.knowledge_base as string;
  return useMutation<void, Error, string>({
    mutationFn: (resourceId) => del(`/knowledge-base/${kbId}/resources/${resourceId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["knowledgeBase", kbId] });
    }
  });
};

export const useDeleteKnowledgeBase = () => {
  return useMutation<void, Error, string>({
    mutationFn: (kbId) => del(`/knowledge-base/${kbId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["knowledgeBases"] });
    }
  });
};

export const useReindexKnowledgeBaseResource = (kbId: string) => {
  return useMutation<void, Error, string>({
    mutationFn: (resourceId) => put(`/knowledge-base/${kbId}/resources/${resourceId}/reindex`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["knowledgeBases"] });
      queryClient.invalidateQueries({ queryKey: ["knowledgeBase", kbId] });
    }
  });
};

export const useReindexKnowledgeBase = () => {
  return useMutation<void, Error, string>({
    mutationFn: (kbId) => put(`/knowledge-base/${kbId}/reindex`),
    onSuccess: (_, kbId) => {
      queryClient.invalidateQueries({ queryKey: ["knowledgeBases"] });
      queryClient.invalidateQueries({ queryKey: ["knowledgeBase", kbId] });
    }
  });
};

export const useBulkDeleteKnowledgeBase = () => {
  return useMutation<void, Error, { kb_ids: string[] }>({
    mutationFn: (data) => del("/knowledge-base/bulk-delete", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["knowledgeBases"] });
    }
  });
};

interface FileStatusPollingOptions {
  onSuccess?: (fileId: string) => void;
  onError?: (fileId: string) => void;
}

export const useFileProcessingStatus = (
  kbId: string,
  fileIds: string[],
  options?: FileStatusPollingOptions
) => {
  return useQuery<MainResponse<KnowledgeBaseDetail>, Error>({
    queryKey: ["knowledgeBase", kbId, "fileStatus", fileIds],
    queryFn: () => get(`/knowledge-base/${kbId}`),
    enabled: !!kbId && fileIds.length > 0,
    refetchInterval: (query) => {
      const files = query?.state?.data?.data?.files;
      if (!files) return false;

      // Check if any file is still processing
      const processingFiles = fileIds.filter(fileId => {
        const file = files.find(f => f.id === fileId);
        if (!file) return false;

        if (file.status === "processing") {
          return true;
        }

        if (file.status === "processed" || file.status === "created") {
          options?.onSuccess?.(fileId);
          return false;
        }

        if (file.status === "failed" || file.status === "errored") {
          options?.onError?.(fileId);
          return false;
        }

        return false;
      });

      return processingFiles.length > 0 ? 2000 : false;
    },
    refetchOnWindowFocus: false,
  });
};
