"use client";

import {
  ref,
  uploadBytes,
  getDownloadURL,
} from "firebase/storage";
import {
  addDoc,
  collection,
  doc,
  updateDoc,
} from "firebase/firestore";
import type { User } from "firebase/auth";
import { getFirebaseDb, getFirebaseStorage } from "@/lib/firebase-client";

const MAX_UPLOAD_BYTES = 20 * 1024 * 1024; // 20MB

/**
 * File types a client may upload. Mirrored in storage.rules, which is the
 * real enforcement - this list only gives a fast, friendly failure. Active
 * content (HTML, SVG, scripts, executables) is deliberately excluded so an
 * uploaded file can never run in a browser when someone opens it.
 */
export const ALLOWED_UPLOAD_TYPES = [
  "application/pdf",
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
  "text/plain",
  "text/csv",
  "application/zip",
  "application/msword",
  "application/vnd.ms-excel",
  "application/vnd.ms-powerpoint",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
] as const;

/** Keeps only safe characters so a file name can never alter the storage path. */
export function sanitizeFileName(name: string): string {
  const cleaned = name
    .replace(/[\\/]+/g, "_")
    .replace(/[^\w.\- ()]+/g, "_")
    .replace(/^\.+/, "")
    .trim()
    .slice(0, 120);
  return cleaned || "file";
}

export class ClientPortalActionError extends Error {}

/**
 * Uploads a file to Storage under the client's own path and records it
 * in Firestore. Storage Security Rules independently enforce that a
 * user can only write under clients/{their own uid}/... - this
 * client-side check is just a fast, friendly failure, not the real
 * boundary.
 */
export async function uploadClientDocument(uid: string, file: File): Promise<void> {
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new ClientPortalActionError(
      "That file is larger than the 20MB upload limit."
    );
  }

  if (!(ALLOWED_UPLOAD_TYPES as readonly string[]).includes(file.type)) {
    throw new ClientPortalActionError(
      "That file type isn't supported. Upload a PDF, image, Office document, text/CSV or ZIP file."
    );
  }

  const storage = getFirebaseStorage();
  const db = getFirebaseDb();
  if (!storage || !db) {
    throw new ClientPortalActionError("Portal is not configured.");
  }

  const safeName = sanitizeFileName(file.name);
  const storagePath = `clients/${uid}/documents/${Date.now()}-${safeName}`;
  const storageRef = ref(storage, storagePath);

  await uploadBytes(storageRef, file, { contentType: file.type });

  await addDoc(collection(db, "clients", uid, "documents"), {
    name: safeName,
    storagePath,
    contentType: file.type || "application/octet-stream",
    sizeBytes: file.size,
    uploadedAt: new Date().toISOString(),
    uploadedBy: "client",
    visibility: "shared",
  });
}

/**
 * Resolves a real, time-limited download URL for a stored document and
 * triggers a browser download. Throws if Storage rules reject the
 * request (e.g. the document doesn't belong to this user).
 */
export async function downloadClientDocument(
  storagePath: string,
  fileName: string
): Promise<void> {
  const storage = getFirebaseStorage();
  if (!storage) {
    throw new ClientPortalActionError("Portal is not configured.");
  }
  const url = await getDownloadURL(ref(storage, storagePath));
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.rel = "noopener noreferrer";
  document.body.appendChild(link);
  link.click();
  link.remove();
}

/** Writes a message to the client's message thread. */
export async function sendClientMessage(uid: string, body: string): Promise<void> {
  const trimmed = body.trim();
  if (!trimmed) {
    throw new ClientPortalActionError("Message can't be empty.");
  }
  if (trimmed.length > 2000) {
    throw new ClientPortalActionError("Message is too long (2000 characters max).");
  }

  const db = getFirebaseDb();
  if (!db) {
    throw new ClientPortalActionError("Portal is not configured.");
  }

  await addDoc(collection(db, "clients", uid, "messages"), {
    body: trimmed,
    sentBy: "client",
    createdAt: new Date().toISOString(),
  });
}

/** Marks a single notification as read. */
export async function markNotificationRead(uid: string, notificationId: string) {
  const db = getFirebaseDb();
  if (!db) return;
  await updateDoc(doc(db, "clients", uid, "notifications", notificationId), {
    read: true,
  });
}

/**
 * Starts a real IntaSend checkout for one invoice and returns the
 * hosted checkout URL to redirect the browser to. The actual "mark as
 * paid" happens server-side once IntaSend's webhook confirms the
 * payment (see app/api/webhooks/intasend/route.ts) - this function
 * only ever starts that process, it never touches the invoice's
 * status itself.
 */
export async function startInvoicePayment(
  user: User,
  invoiceId: string
): Promise<string> {
  const idToken = await user.getIdToken();

  const response = await fetch("/api/billing/intasend-checkout", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify({ invoiceId }),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new ClientPortalActionError(
      data.error || "Couldn't start payment. Please try again."
    );
  }
  if (!data.url) {
    throw new ClientPortalActionError("Couldn't start payment. Please try again.");
  }

  return data.url as string;
}
