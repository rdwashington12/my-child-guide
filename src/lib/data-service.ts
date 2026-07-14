import type { AppState, DocumentRecord, QuickLog } from "@/lib/types";

export interface FamilyDataService {
  loadFamily(familyId: string): Promise<AppState>;
  createQuickLog(log: Omit<QuickLog, "id">): Promise<QuickLog>;
  uploadDocument(file: File, record: Omit<DocumentRecord, "id" | "size" | "uploadedAt">): Promise<DocumentRecord>;
  getSignedDocumentUrl(path: string, expiresInSeconds?: number): Promise<string>;
}

export class SupabaseFamilyDataService implements FamilyDataService {
  async loadFamily(familyId: string): Promise<AppState> {
    void familyId;
    throw new Error("Map database rows into AppState after connecting a project. Demo mode remains fully functional without credentials.");
  }

  async createQuickLog(log: Omit<QuickLog, "id">) {
    const { getSupabaseBrowserClient } = await import("@/lib/supabase/client");
    const supabase = getSupabaseBrowserClient();
    const { data, error } = await supabase.from("daily_logs").insert({
      family_id: "resolved-on-server",
      child_id: log.childId,
      category: log.category,
      value: log.value,
      note: log.note,
      occurred_at: log.occurredAt,
      shared: log.shared,
    }).select().single();
    if (error) throw error;
    return { ...log, id: data.id as string };
  }

  async uploadDocument(file: File, record: Omit<DocumentRecord, "id" | "size" | "uploadedAt">) {
    const { getSupabaseBrowserClient } = await import("@/lib/supabase/client");
    const supabase = getSupabaseBrowserClient();
    if (!record.storagePath) throw new Error("A family-scoped storage path is required.");
    const { error: uploadError } = await supabase.storage.from("family-documents").upload(record.storagePath, file, { upsert: false });
    if (uploadError) throw uploadError;
    const { data, error } = await supabase.from("documents").insert({
      child_id: record.childId,
      name: record.name,
      category: record.category,
      storage_path: record.storagePath,
      size_bytes: file.size,
      content_type: file.type,
      shared: record.shared,
    }).select().single();
    if (error) throw error;
    return { ...record, id: data.id as string, size: `${Math.max(1, Math.round(file.size / 1024))} KB`, uploadedAt: data.created_at as string };
  }

  async getSignedDocumentUrl(path: string, expiresInSeconds = 60) {
    const { getSupabaseBrowserClient } = await import("@/lib/supabase/client");
    const { data, error } = await getSupabaseBrowserClient().storage.from("family-documents").createSignedUrl(path, expiresInSeconds);
    if (error) throw error;
    return data.signedUrl;
  }
}
