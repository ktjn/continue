import { describe, expect, it, vi } from "vitest";
import { createMockStore, getEmptyRootState } from "../../util/test/mockStore";
import { RootState } from "../store";
import { compactConversation } from "./compactConversation";

describe("compactConversation thunk", () => {
  it("requests compaction, reloads the session, and clears loading state", async () => {
    const mockStore = createMockStore();
    const sessionId = (mockStore.getState() as RootState).session.id;
    const mockIdeMessenger = mockStore.mockIdeMessenger;

    mockIdeMessenger.responses["conversation/compact"] = undefined;
    mockIdeMessenger.responses["history/load"] = {
      sessionId,
      title: "Session",
      workspaceDirectory: "",
      history: [],
    };
    const requestSpy = vi.spyOn(mockIdeMessenger, "request");

    await mockStore.dispatch(compactConversation({ index: 2 }) as any);

    expect(requestSpy).toHaveBeenCalledWith("conversation/compact", {
      index: 2,
      sessionId,
    });
    expect(requestSpy).toHaveBeenCalledWith("history/load", { id: sessionId });
    expect(
      (mockStore.getState() as RootState).session.compactionLoading[2],
    ).toBeUndefined();
  });

  it("clears loading state even if the compact request fails", async () => {
    const mockStore = createMockStore();

    await mockStore.dispatch(compactConversation({ index: 5 }) as any);

    expect(
      (mockStore.getState() as RootState).session.compactionLoading[5],
    ).toBeUndefined();
  });

  it("does nothing when there is no active session", async () => {
    const initialState = getEmptyRootState();
    initialState.session.id = "" as any;
    const mockStore = createMockStore(initialState);
    const requestSpy = vi.spyOn(mockStore.mockIdeMessenger, "request");

    await mockStore.dispatch(compactConversation({ index: 0 }) as any);

    expect(requestSpy).not.toHaveBeenCalled();
  });
});
