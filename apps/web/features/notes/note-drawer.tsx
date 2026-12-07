"use client";

import { Button, buttonVariants } from "@repo/ui/components/button";
import {
  createDrawerHandle,
  type DrawerHandle,
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
  DrawerTrigger,
  DrawerVirtualKeyboardProvider,
} from "@repo/ui/components/drawer";
import { Textarea } from "@repo/ui/components/textarea";
import { useMediaQuery } from "@repo/ui/hooks/use-media-query";
import { cn } from "@repo/ui/lib/utils";
import {
  CheckIcon,
  LockIcon,
  NotebookPenIcon,
  NotebookTextIcon,
  XIcon,
} from "lucide-react";
import { useEffect, useId, useRef, useState, type RefObject } from "react";
import { flushSync } from "react-dom";
import { NOTE_MAX_LENGTH, normalizeNote, noteLength } from "../../lib/notes";
import {
  deleteNoteAction,
  getNoteAction,
  saveNoteAction,
  type NoteErrorCode,
} from "../../server/note-actions";

// One drawer per page edits the note of whichever problem's trigger opened it:
// every <NoteTrigger> shares `noteDrawer` and passes its problem as payload.
// Notes are private and plain text; they never touch bookmarks or progress.

type Note = { content: string; updatedAt: Date };

export type NotePayload = {
  problemId: string;
  problemTitle: string;
  /** Where the problem sits, e.g. "Arrays · Two Pointers". */
  context: string;
  /** The note when the page already has it; otherwise it's fetched on open. */
  note?: Note | null;
};

export const noteDrawer: DrawerHandle<NotePayload> =
  createDrawerHandle<NotePayload>();

export const NOTE_GUIDANCE =
  "Record your approach, mistakes, complexity and the key insight you want to remember.";

const ERRORS: Record<NoteErrorCode, string> = {
  unauthenticated: "Your session has ended. Sign in again to save notes.",
  invalid: "That note couldn't be saved. Refresh the page and try again.",
  "not-found": "This problem no longer exists. Refresh the page.",
  "too-long": `Notes can be up to ${NOTE_MAX_LENGTH.toLocaleString("en")} characters.`,
  failed: "Couldn't save your note. Check your connection and try again.",
};

const savedFormat = new Intl.DateTimeFormat("en", {
  day: "numeric",
  month: "short",
  hour: "numeric",
  minute: "2-digit",
});

/** Opens the note drawer for one problem; marks problems that have a note. */
export function NoteTrigger({
  problemId,
  problemTitle,
  context,
  hasNote,
  note,
  className,
}: {
  problemId: string;
  problemTitle: string;
  context: string;
  hasNote: boolean;
  note?: Note | null;
  className?: string;
}) {
  const Icon = hasNote ? NotebookTextIcon : NotebookPenIcon;
  return (
    <DrawerTrigger
      handle={noteDrawer}
      payload={{ problemId, problemTitle, context, note }}
      aria-label={
        hasNote
          ? `Edit note on ${problemTitle}`
          : `Add a note on ${problemTitle}`
      }
      title={hasNote ? "Edit note" : "Add note"}
      data-has-note={hasNote || undefined}
      className={cn(
        buttonVariants({ variant: "ghost", size: "icon-sm" }),
        "relative text-muted-foreground hover:text-foreground data-has-note:text-foreground",
        className,
      )}
    >
      <Icon aria-hidden />
      {hasNote ? (
        <span
          aria-hidden
          className="absolute top-1 right-1 size-1.5 rounded-full bg-primary ring-2 ring-background"
        />
      ) : null}
    </DrawerTrigger>
  );
}

/** "Edit" text button for lists that show the note (the /saved page). */
export function NoteEditButton({
  payload,
  className,
}: {
  payload: NotePayload;
  className?: string;
}) {
  return (
    <DrawerTrigger
      handle={noteDrawer}
      payload={payload}
      aria-label={`Edit note on ${payload.problemTitle}`}
      className={cn(
        buttonVariants({ variant: "outline", size: "sm" }),
        className,
      )}
    >
      <NotebookPenIcon aria-hidden />
      Edit
    </DrawerTrigger>
  );
}

/**
 * The page's note drawer: a side panel from the right on wider screens, a
 * bottom sheet on phones. Mount once on pages that render note triggers.
 */
export function NoteDrawer() {
  const wide = useMediaQuery("(min-width: 40rem)");
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  // Unsaved text per problem, kept while the page is open so closing the
  // drawer by accident doesn't lose it.
  const drafts = useRef(new Map<string, string>());

  return (
    <Drawer handle={noteDrawer} swipeDirection={wide ? "right" : "down"}>
      {({ payload }) => (
        <DrawerVirtualKeyboardProvider>
          <DrawerContent
            // Typing starts right away with a keyboard; on touch the sheet
            // opens first, so the on-screen keyboard doesn't cover it.
            initialFocus={(openType) =>
              openType === "touch" ? true : (textareaRef.current ?? true)
            }
            className="data-[swipe-axis=x]:sm:[--drawer-content-width:28rem]"
          >
            {payload ? (
              <NoteEditor
                key={payload.problemId}
                payload={payload}
                drafts={drafts.current}
                textareaRef={textareaRef}
              />
            ) : null}
          </DrawerContent>
        </DrawerVirtualKeyboardProvider>
      )}
    </Drawer>
  );
}

type Status =
  | { kind: "idle" }
  | { kind: "saving" }
  | { kind: "deleting" }
  | { kind: "saved" }
  | { kind: "deleted" }
  | { kind: "error"; message: string };

function NoteEditor({
  payload,
  drafts,
  textareaRef,
}: {
  payload: NotePayload;
  drafts: Map<string, string>;
  textareaRef: RefObject<HTMLTextAreaElement | null>;
}) {
  const { problemId, problemTitle, context } = payload;
  const known = payload.note !== undefined;
  const [load, setLoad] = useState<"loading" | "ready" | "error">(
    known ? "ready" : "loading",
  );
  const [saved, setSaved] = useState<Note | null>(payload.note ?? null);
  const [draft, setDraft] = useState(
    () => drafts.get(problemId) ?? payload.note?.content ?? "",
  );
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const deleteRef = useRef<HTMLButtonElement>(null);
  const confirmRef = useRef<HTMLButtonElement>(null);
  const id = useId();

  /** Delete swaps for its confirmation and back; keep keyboard focus on it. */
  function showDeleteConfirm(show: boolean) {
    flushSync(() => setConfirmingDelete(show));
    (show ? confirmRef : deleteRef).current?.focus();
  }

  useEffect(() => {
    if (load !== "loading") return;
    let current = true;
    getNoteAction(problemId).then(
      (result) => {
        if (!current) return;
        if (!result.ok) {
          setLoad("error");
          return;
        }
        setSaved(result.note);
        // An unsaved draft from earlier in this visit wins over the stored note.
        if (!drafts.has(problemId)) setDraft(result.note?.content ?? "");
        setLoad("ready");
      },
      () => {
        if (current) setLoad("error");
      },
    );
    return () => {
      current = false;
    };
  }, [load, problemId, drafts]);

  const length = noteLength(draft);
  const over = length - NOTE_MAX_LENGTH;
  const stored = saved?.content ?? "";
  const dirty = normalizeNote(draft) !== stored;
  const busy = status.kind === "saving" || status.kind === "deleting";
  const canSave = load === "ready" && dirty && over <= 0 && !busy;

  function edit(value: string) {
    setDraft(value);
    drafts.set(problemId, value);
    setConfirmingDelete(false);
    if (status.kind !== "idle" && !busy) setStatus({ kind: "idle" });
  }

  async function save() {
    if (!canSave) return;
    const sent = draft;
    setStatus({ kind: "saving" });
    try {
      const result = await saveNoteAction(problemId, sent);
      if (!result.ok) {
        setStatus({ kind: "error", message: ERRORS[result.error] });
        return;
      }
      setSaved(result.note);
      // Show the stored (trimmed) text unless the user kept typing.
      setDraft((now) => (now === sent ? (result.note?.content ?? "") : now));
      if (drafts.get(problemId) === sent) drafts.delete(problemId);
      setStatus({ kind: result.note ? "saved" : "deleted" });
    } catch {
      setStatus({ kind: "error", message: ERRORS.failed });
    }
  }

  async function remove() {
    const fail = (message: string) => {
      // The confirmation stays up with its buttons enabled again.
      flushSync(() => setStatus({ kind: "error", message }));
      confirmRef.current?.focus();
    };
    setStatus({ kind: "deleting" });
    try {
      const result = await deleteNoteAction(problemId);
      if (!result.ok) {
        fail(
          result.error === "failed"
            ? "Couldn't delete your note. Please try again."
            : ERRORS[result.error],
        );
        return;
      }
      drafts.delete(problemId);
      flushSync(() => {
        setSaved(null);
        setDraft("");
        setConfirmingDelete(false);
        setStatus({ kind: "deleted" });
      });
      // The delete control is gone: continue in the now-empty editor, except
      // on touch screens, where focusing it would pop up the keyboard.
      if (window.matchMedia("(pointer: fine)").matches) {
        textareaRef.current?.focus();
      }
    } catch {
      fail("Couldn't delete your note. Please try again.");
    }
  }

  const descriptionId = `${id}-description`;
  const counterId = `${id}-counter`;

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <header className="flex items-start gap-3 border-b px-5 pt-5 pb-4">
        <div className="grid min-w-0 flex-1 gap-1">
          <p className="flex items-center gap-1.5 type-eyebrow text-muted-foreground">
            <LockIcon aria-hidden className="size-3" />
            Private note
          </p>
          <DrawerTitle className="break-words">{problemTitle}</DrawerTitle>
          <p className="type-meta-sm break-words text-muted-foreground">
            {context}
          </p>
        </div>
        <DrawerClose
          aria-label="Close note"
          className={cn(
            buttonVariants({ variant: "ghost", size: "icon-sm" }),
            "-mt-1 -mr-2 text-muted-foreground",
          )}
        >
          <XIcon aria-hidden />
        </DrawerClose>
      </header>

      <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto overscroll-contain px-5 py-4">
        <DrawerDescription id={descriptionId} className="text-pretty">
          {NOTE_GUIDANCE}
        </DrawerDescription>
        <label htmlFor={`${id}-text`} className="sr-only">
          Note on {problemTitle}
        </label>
        <Textarea
          id={`${id}-text`}
          ref={textareaRef}
          value={draft}
          readOnly={load !== "ready"}
          placeholder={
            load === "loading"
              ? "Loading your note…"
              : "e.g. Sort, then two pointers. Missed duplicates at first. O(n²) time, O(1) space."
          }
          aria-describedby={`${descriptionId} ${counterId}`}
          aria-invalid={over > 0 || undefined}
          // Dragging inside the text scrolls or selects it; it never
          // swipes the drawer closed.
          data-base-ui-swipe-ignore=""
          spellCheck
          onChange={(event) => edit(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
              event.preventDefault();
              void save();
            }
          }}
          className="min-h-44 flex-1 resize-none field-sizing-fixed leading-relaxed read-only:text-muted-foreground"
        />
        <div className="flex items-center justify-between gap-3 type-meta-sm text-muted-foreground">
          <span className="hidden sm:inline">
            <kbd>Ctrl</kbd>/<kbd>⌘</kbd> + <kbd>Enter</kbd> to save
          </span>
          <span
            id={counterId}
            className={cn(
              "ml-auto tabular-nums",
              over > 0 && "text-destructive",
            )}
          >
            <span className="sr-only">Characters used: </span>
            {length.toLocaleString("en")} /{" "}
            {NOTE_MAX_LENGTH.toLocaleString("en")}
          </span>
        </div>
      </div>

      <footer className="grid gap-3 border-t px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <p
          role="status"
          aria-live="polite"
          className={cn(
            "flex min-h-5 items-center gap-1.5 type-meta-sm text-muted-foreground",
            (status.kind === "error" || load === "error" || over > 0) &&
              "text-destructive",
          )}
        >
          <StatusText
            load={load}
            status={status}
            over={over}
            dirty={dirty}
            saved={saved}
            onRetry={() => setLoad("loading")}
          />
        </p>

        {confirmingDelete ? (
          <div
            role="group"
            aria-labelledby={`${id}-confirm`}
            className="flex flex-wrap items-center justify-end gap-2"
            onKeyDown={(event) => {
              // Escape backs out of the confirmation, not out of the drawer.
              if (event.key === "Escape" && !busy) {
                event.stopPropagation();
                showDeleteConfirm(false);
              }
            }}
          >
            <p id={`${id}-confirm`} className="mr-auto type-body-sm">
              Delete this note for good?
            </p>
            <Button
              type="button"
              variant="ghost"
              onClick={() => showDeleteConfirm(false)}
              disabled={busy}
            >
              Cancel
            </Button>
            <Button
              ref={confirmRef}
              type="button"
              variant="destructive"
              onClick={() => void remove()}
              disabled={busy}
            >
              {status.kind === "deleting" ? "Deleting…" : "Delete note"}
            </Button>
          </div>
        ) : (
          <div className="flex items-center justify-end gap-2">
            {saved ? (
              <Button
                ref={deleteRef}
                type="button"
                variant="ghost"
                className="mr-auto text-destructive hover:text-destructive"
                onClick={() => showDeleteConfirm(true)}
                disabled={busy || load !== "ready"}
              >
                Delete
              </Button>
            ) : null}
            <Button
              type="button"
              onClick={() => void save()}
              disabled={!canSave}
              className="min-w-20"
            >
              {status.kind === "saving" ? "Saving…" : "Save"}
            </Button>
          </div>
        )}
      </footer>
    </div>
  );
}

function StatusText({
  load,
  status,
  over,
  dirty,
  saved,
  onRetry,
}: {
  load: "loading" | "ready" | "error";
  status: Status;
  over: number;
  dirty: boolean;
  saved: Note | null;
  onRetry: () => void;
}) {
  if (load === "loading") return <>Loading your note…</>;
  if (load === "error") {
    return (
      <>
        Couldn&apos;t load your note.
        <button
          type="button"
          onClick={onRetry}
          className="rounded-sm text-foreground underline underline-offset-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          Try again
        </button>
      </>
    );
  }
  switch (status.kind) {
    case "saving":
      return <>Saving…</>;
    case "deleting":
      return <>Deleting…</>;
    case "error":
      return <>{status.message}</>;
    case "saved":
      return (
        <>
          <CheckIcon aria-hidden className="size-3.5 text-success" />
          Saved
        </>
      );
    case "deleted":
      return <>Note deleted</>;
  }
  if (over > 0) {
    return (
      <>
        {over.toLocaleString("en")} {over === 1 ? "character" : "characters"}{" "}
        over the limit
      </>
    );
  }
  if (dirty) return <>Unsaved changes</>;
  if (saved) return <>Last saved {savedFormat.format(saved.updatedAt)}</>;
  return <>Only you can see this note.</>;
}
