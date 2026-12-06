import { create } from "zustand";
import { persist } from "zustand/middleware";
import { SAMPLE_PROJECTS, type ProjectSpec } from "@/lib/project-spec";

export interface AppliedChangeBadge {
  label: string;
  detail: string;
}

export interface ChatTurn {
  id: string;
  role: "user" | "assistant";
  content: string;
  changes?: AppliedChangeBadge[];
  timestamp: string;
  undoSnapshotId?: string;
}

export interface UndoEntry {
  id: string;
  label: string;
  specSnapshot: ProjectSpec;
}

export interface UserSession {
  signedIn: boolean;
  name: string;
  email: string;
  plan: "Guest" | "Starter" | "Creator" | "Studio";
  credits: number;
  maxCredits: number;
}

interface StudioState {
  user: UserSession;
  signInDemo: (name: string, email: string, plan?: UserSession["plan"]) => void;
  signOut: () => void;
  upgradePlan: (plan: UserSession["plan"]) => void;
  spendCredits: (amount: number) => boolean;

  projects: ProjectSpec[];
  activeProject: ProjectSpec;
  currentTimeSec: number;
  isPlaying: boolean;

  undoStack: UndoEntry[];
  redoStack: UndoEntry[];
  chatTurns: ChatTurn[];

  setActiveProject: (spec: ProjectSpec, pushToLibrary?: boolean) => void;
  selectProjectById: (id: string) => void;
  applySpecMutation: (
    nextSpec: ProjectSpec,
    changeLabel: string,
    chatTurn?: Omit<ChatTurn, "id" | "timestamp" | "undoSnapshotId">
  ) => void;
  undo: () => void;
  redo: () => void;
  undoToSnapshot: (snapshotId: string) => void;
  addUserMessage: (content: string) => void;

  setCurrentTimeSec: (sec: number) => void;
  setIsPlaying: (playing: boolean) => void;
}

const INITIAL_CHAT: ChatTurn[] = [
  {
    id: "welcome-1",
    role: "assistant",
    content:
      "Your video is ready! Silences are trimmed, captions are synced, and motion graphics are placed. Ask for any change below in plain words.",
    changes: [
      { label: "Silences removed", detail: "Clean natural cuts" },
      { label: "Captions added", detail: "Auto-synced words" },
      { label: "Motion graphics", detail: "2 cards placed" },
    ],
    timestamp: "Ready",
  },
];

export const useStudioStore = create<StudioState>()(
  persist(
    (set, get) => ({
      user: {
        signedIn: false,
        name: "Creator",
        email: "",
        plan: "Guest",
        credits: 250,
        maxCredits: 250,
      },

      signInDemo: (name, email, plan = "Creator") => {
        const planCredits =
          plan === "Starter"
            ? 250
            : plan === "Creator"
            ? 1250
            : plan === "Studio"
            ? 3000
            : 250;
        set({
          user: {
            signedIn: true,
            name: name || "Creator",
            email,
            plan,
            credits: planCredits,
            maxCredits: planCredits,
          },
        });
      },

      signOut: () =>
        set({
          user: {
            signedIn: false,
            name: "Creator",
            email: "",
            plan: "Guest",
            credits: 250,
            maxCredits: 250,
          },
        }),

      upgradePlan: (plan) => {
        const planCredits =
          plan === "Starter"
            ? 250
            : plan === "Creator"
            ? 1250
            : plan === "Studio"
            ? 3000
            : 250;
        set((state) => ({
          user: {
            ...state.user,
            signedIn: plan !== "Guest" ? true : state.user.signedIn,
            plan,
            credits: planCredits,
            maxCredits: planCredits,
          },
        }));
      },

      spendCredits: (amount) => {
        const { user } = get();
        if (user.credits < amount) return false;
        set({
          user: {
            ...user,
            credits: Math.max(0, user.credits - amount),
          },
        });
        return true;
      },

      projects: SAMPLE_PROJECTS,
      activeProject: SAMPLE_PROJECTS[0],
      currentTimeSec: 0.6,
      isPlaying: true,

      undoStack: [],
      redoStack: [],
      chatTurns: INITIAL_CHAT,

      setActiveProject: (spec, pushToLibrary = true) =>
        set((state) => {
          const exists = state.projects.some((p) => p.id === spec.id);
          const nextProjects = pushToLibrary
            ? exists
              ? state.projects.map((p) => (p.id === spec.id ? spec : p))
              : [spec, ...state.projects]
            : state.projects;
          return {
            activeProject: spec,
            projects: nextProjects,
            currentTimeSec: 0,
            undoStack: [],
            redoStack: [],
          };
        }),

      selectProjectById: (id) => {
        const found = get().projects.find((p) => p.id === id);
        if (!found) return;
        set({
          activeProject: found,
          currentTimeSec: 0,
          undoStack: [],
          redoStack: [],
        });
      },

      applySpecMutation: (nextSpec, changeLabel, chatTurn) =>
        set((state) => {
          const snapId = `snap-${Date.now()}-${Math.random()
            .toString(36)
            .slice(2, 6)}`;
          const entry: UndoEntry = {
            id: snapId,
            label: changeLabel,
            specSnapshot: structuredClone(state.activeProject),
          };

          const nextProjects = state.projects.map((p) =>
            p.id === nextSpec.id ? nextSpec : p
          );

          const nextTurns = chatTurn
            ? [
                ...state.chatTurns,
                {
                  ...chatTurn,
                  id: `msg-${Date.now()}`,
                  timestamp: "Just now",
                  undoSnapshotId: snapId,
                },
              ]
            : state.chatTurns;

          return {
            activeProject: nextSpec,
            projects: nextProjects,
            undoStack: [...state.undoStack.slice(-24), entry],
            redoStack: [],
            chatTurns: nextTurns,
          };
        }),

      undo: () =>
        set((state) => {
          if (!state.undoStack.length) return state;
          const last = state.undoStack[state.undoStack.length - 1];
          const currentEntry: UndoEntry = {
            id: `redo-${Date.now()}`,
            label: last.label,
            specSnapshot: structuredClone(state.activeProject),
          };
          return {
            activeProject: last.specSnapshot,
            projects: state.projects.map((p) =>
              p.id === last.specSnapshot.id ? last.specSnapshot : p
            ),
            undoStack: state.undoStack.slice(0, -1),
            redoStack: [...state.redoStack, currentEntry],
          };
        }),

      redo: () =>
        set((state) => {
          if (!state.redoStack.length) return state;
          const last = state.redoStack[state.redoStack.length - 1];
          const currentEntry: UndoEntry = {
            id: `undo-${Date.now()}`,
            label: last.label,
            specSnapshot: structuredClone(state.activeProject),
          };
          return {
            activeProject: last.specSnapshot,
            projects: state.projects.map((p) =>
              p.id === last.specSnapshot.id ? last.specSnapshot : p
            ),
            redoStack: state.redoStack.slice(0, -1),
            undoStack: [...state.undoStack, currentEntry],
          };
        }),

      undoToSnapshot: (snapshotId) =>
        set((state) => {
          const idx = state.undoStack.findIndex((u) => u.id === snapshotId);
          if (idx === -1) return state;
          const target = state.undoStack[idx];
          return {
            activeProject: target.specSnapshot,
            projects: state.projects.map((p) =>
              p.id === target.specSnapshot.id ? target.specSnapshot : p
            ),
            undoStack: state.undoStack.slice(0, idx),
          };
        }),

      addUserMessage: (content) =>
        set((state) => ({
          chatTurns: [
            ...state.chatTurns,
            {
              id: `usr-${Date.now()}`,
              role: "user",
              content,
              timestamp: "Just now",
            },
          ],
        })),

      setCurrentTimeSec: (sec) => set({ currentTimeSec: sec }),
      setIsPlaying: (playing) => set({ isPlaying: playing }),
    }),
    {
      name: "heavenclip-studio-v2",
      partialize: (state) => {
        // Filter out expired blob:// uploads when persisting to localStorage
        const safeProjects = state.projects.filter(
          (p) => !p.sourceMedia.videoUrl?.startsWith("blob:")
        );
        const safeActive = state.activeProject.sourceMedia.videoUrl?.startsWith(
          "blob:"
        )
          ? SAMPLE_PROJECTS[0]
          : state.activeProject;
        return {
          user: state.user,
          projects: safeProjects.length ? safeProjects : SAMPLE_PROJECTS,
          activeProject: safeActive,
        };
      },
    }
  )
);
