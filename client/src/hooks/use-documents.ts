import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import type { Document, CreateDocumentRequest } from "@shared/schema";

export function useDocuments() {
  return useQuery<Document[]>({
    queryKey: [api.documents.list.path],
    queryFn: async () => {
      const res = await fetch(api.documents.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch documents");
      const data = await res.json();
      return api.documents.list.responses[200].parse(data);
    },
  });
}

export function useDocument(id?: number) {
  return useQuery<Document | null>({
    queryKey: [api.documents.get.path, id],
    queryFn: async () => {
      if (!id) return null;
      const url = buildUrl(api.documents.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch document");
      const data = await res.json();
      return api.documents.get.responses[200].parse(data);
    },
    enabled: !!id,
  });
}

export function useGenerateDocument() {
  const queryClient = useQueryClient();
  return useMutation<Document, Error, CreateDocumentRequest>({
    mutationFn: async (data) => {
      const validated = api.documents.generate.input.parse(data);
      const res = await fetch(api.documents.generate.path, {
        method: api.documents.generate.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });
      
      if (!res.ok) {
        if (res.status === 400) {
          const error = api.documents.generate.responses[400].parse(await res.json());
          throw new Error(error.message);
        }
        throw new Error("Failed to generate document");
      }
      
      const responseData = await res.json();
      return api.documents.generate.responses[201].parse(responseData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.documents.list.path] });
    },
  });
}
