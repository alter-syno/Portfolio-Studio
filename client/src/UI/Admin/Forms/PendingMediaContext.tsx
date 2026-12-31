"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { ADMIN_CLIENT_ROUTES } from "@/Infrastructure/Routes/RouteRegistry";

export interface PendingUploadItem {
  file: File;
  previewUrl: string;
  folder: string;
}

interface PendingMediaContextValue {
  stageFile: (fieldKey: string, file: File, folder: string) => string;
  getPreview: (fieldKey: string) => string | null;
  clearAll: () => void;
  uploadAllPending: () => Promise<Record<string, string>>;
  hasPending: boolean;
}

const PendingMediaContext = createContext<PendingMediaContextValue | null>(
  null
);

export function PendingMediaProvider({ children }: { children: ReactNode }) {
  const [entries, setEntries] = useState<Record<string, PendingUploadItem>>({});
  const entriesRef = useRef(entries);
  entriesRef.current = entries;

  const revokeAll = useCallback((map: Record<string, PendingUploadItem>) => {
    for (const item of Object.values(map)) {
      URL.revokeObjectURL(item.previewUrl);
    }
  }, []);

  useEffect(() => {
    return () => revokeAll(entriesRef.current);
  }, [revokeAll]);

  const stageFile = useCallback(
    (fieldKey: string, file: File, folder: string): string => {
      const previewUrl = URL.createObjectURL(file);
      setEntries((prev) => {
        const old = prev[fieldKey];
        if (old) URL.revokeObjectURL(old.previewUrl);
        return {
          ...prev,
          [fieldKey]: { file, previewUrl, folder },
        };
      });
      return previewUrl;
    },
    []
  );

  const getPreview = useCallback(
    (fieldKey: string): string | null => entries[fieldKey]?.previewUrl ?? null,
    [entries]
  );

  const clearAll = useCallback(() => {
    revokeAll(entriesRef.current);
    setEntries({});
  }, [revokeAll]);

  const uploadAllPending = useCallback(async (): Promise<
    Record<string, string>
  > => {
    const current = entriesRef.current;
    const uploadedUrls: Record<string, string> = {};

    for (const [fieldKey, item] of Object.entries(current)) {
      const fd = new FormData();
      fd.append("file", item.file);
      fd.append("folder", item.folder);

      const res = await fetch(ADMIN_CLIENT_ROUTES.apiMediaUpload, {
        method: "POST",
        body: fd,
      });
      const payload = (await res.json()) as {
        data?: { url: string };
        error?: string;
      };
      if (!res.ok || !payload.data?.url) {
        throw new Error(
          payload.error ||
            "Photo upload failed — please check your Cloudinary API secret in .env."
        );
      }
      uploadedUrls[fieldKey] = payload.data.url;
    }

    revokeAll(current);
    setEntries({});
    return uploadedUrls;
  }, [revokeAll]);

  return (
    <PendingMediaContext.Provider
      value={{
        stageFile,
        getPreview,
        clearAll,
        uploadAllPending,
        hasPending: Object.keys(entries).length > 0,
      }}
    >
      {children}
    </PendingMediaContext.Provider>
  );
}

export function usePendingMedia(): PendingMediaContextValue | null {
  return useContext(PendingMediaContext);
}

export function applyUploadedUrlsToRecord(
  record: Record<string, unknown>,
  uploaded: Record<string, string>
): Record<string, unknown> {
  const next = structuredClone(record);
  for (const [path, url] of Object.entries(uploaded)) {
    const parts = path.split(".");
    if (parts.length === 1) {
      next[parts[0]] = url;
    } else if (parts.length === 2) {
      const parent =
        (next[parts[0]] as Record<string, unknown> | undefined) ?? {};
      next[parts[0]] = { ...parent, [parts[1]]: url };
    }
  }
  return next;
}
