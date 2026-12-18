import { createAsyncThunk } from "@reduxjs/toolkit";
import { setCompactionLoading } from "../slices/sessionSlice";
import { ThunkApiType } from "../store";
import { loadSession } from "./session";

export const compactConversation = createAsyncThunk<
  void,
  { index: number },
  ThunkApiType
>(
  "session/compactConversation",
  async ({ index }, { extra, dispatch, getState }) => {
    const sessionId = getState().session.id;
    if (!sessionId) {
      return;
    }

    dispatch(setCompactionLoading({ index, loading: true }));
    try {
      await extra.ideMessenger.request("conversation/compact", {
        index,
        sessionId,
      });

      await dispatch(
        loadSession({
          sessionId,
          saveCurrentSession: false,
        }),
      );
    } finally {
      dispatch(setCompactionLoading({ index, loading: false }));
    }
  },
);
