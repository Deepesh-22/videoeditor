import { create } from "zustand";
import {
  SAMPLE_PROJECTS,
  type ProjectSpec,
} from "@/lib/project-spec";

export interface ToolCallBadge {
  tool: string;
  argsSummary: string;
  resultSummary: string;
}

export interface ChatTurn {
  id: string;
  role: "user" | "assistant";
  content: string;
  agentName?: "HeavenClip" | "Claude" | "ChatGPT" | "Cursor";
  toolCalls?: ToolCallBadge[];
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
  hasSeenIntro: boolean;
  setHasSeenIntro: (seen: boolean) => void;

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
    id: "init-1",
    role: "user",
    content: "Remove silences, pull the strongest hook to 0:00, and add bold kinetic captions + stat cards.",
    timestamp: "Just now",
  },
  {
    id: "init-2",
    role: "assistant",
    agentName: "HeavenClip",
    content:
      "Done — I trimmed 2 dead-air pauses with 65ms phoneme buffers, locked your 98-score hook at 0:00, synced word-by-word captions, and placed 3 motion graphic cards.",
    toolCalls: [
      {
        tool: "heavenclip / trim_silences",
        argsSummary: "threshold -38dB, buffer 65ms",
        resultSummary: "Removed 2.3s dead air",
      },
      {
        tool: "heavenclip / set_captions",
        argsSummary: "Hormozi Pop · 90+ lang auto",
        resultSummary: "Synced 34 words",
      },
      {
        tool: "heavenclip / add_motion_graphic ×3",
        argsSummary: "HookHeadline, StatCounter, Checklist",
        resultSummary: "3 cards placed",
      },
    ],
    timestamp: "Just now",
  },
];

export const useStudioStore = create<StudioState>((set, get) => ({
  hasSeenIntro: false,
  setHasSeenIntro: (seen) => set({ hasSeenIntro: seen }),

  user: {
    signedIn: false,
    name: "Guest Creator",
    email: "",
    plan: "Guest",
    credits: 250,
    maxCredits: 250,
  },

  signInDemo: (name, email, plan = "Creator") => {
    const planCredits =
      plan === "Starter" ? 250 : plan === "Creator" ? 1250 : plan === "Studio" ? 3000 : 250;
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
        name: "Guest Creator",
        email: "",
        plan: "Guest",
        credits: 250,
        maxCredits: 250,
      },
    }),

  upgradePlan: (plan) => {
    const planCredits =
      plan === "Starter" ? 250 : plan === "Creator" ? 1250 : plan === "Studio" ? 3000 : 250;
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
  currentTimeSec: 0.8,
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
    if (found) {
      set({
        activeProject: found,
        currentTimeSec: 0,
        undoStack: [],
        redoStack: [],
      });
    }
  },

  applySpecMutation: (nextSpec, changeLabel, chatTurn) =>
    set((state) => {
      const snapshotId = `undo-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const entry: UndoEntry = {
        id: snapshotId,
        label: changeLabel,
        specSnapshot: structuredClone(state.activeProject),
      };
      const updatedProjects = state.projects.map((p) =>
        p.id === nextSpec.id ? nextSpec : p
      );
      const nextChat = chatTurn
        ? [
            ...state.chatTurns,
            {
              ...chatTurn,
              id: `turn-${Date.now()}`,
              timestamp: "Just now",
              undoSnapshotId: snapshotId,
            },
          ]
        : state.chatTurns;

      return {
        activeProject: nextSpec,
        projects: updatedProjects.some((p) => p.id === nextSpec.id)
          ? updatedProjects
          : [nextSpec, ...updatedProjects],
        undoStack: [...state.undoStack.slice(-19), entry],
        redoStack: [],
        chatTurns: nextChat,
      };
    }),

  undo: () =>
    set((state) => {
      if (!state.undoStack.length) return state;
      const last = state.undoStack[state.undoStack.length - 1];
      const redoEntry: UndoEntry = {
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
        redoStack: [...state.redoStack, redoEntry],
      };
    }),

  redo: () =>
    set((state) => {
      if (!state.redoStack.length) return state;
      const last = state.redoStack[state.redoStack.length - 1];
      const undoEntry: UndoEntry = {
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
        undoStack: [...state.undoStack, undoEntry],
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
          id: `user-${Date.now()}`,
          role: "user",
          content,
          timestamp: "Just now",
        },
      ],
    })),

  setCurrentTimeSec: (sec) => set({ currentTimeSec: sec }),
  setIsPlaying: (playing) => set({ isPlaying: playing }),
}));
